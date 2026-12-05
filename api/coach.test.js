import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_MODEL,
  MAX_BODY_BYTES,
  parseAndValidateModelResponse,
  validateRequestPayload,
} from './coachCore.js'
import { createCoachHandler } from './coach.js'

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value
    },
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

test('validateRequestPayload rejects unsupported modes and invalid inputs', () => {
  assert.equal(validateRequestPayload(null).ok, false)
  assert.equal(validateRequestPayload({ mode: 'chat' }).ok, false)
  assert.equal(validateRequestPayload({ mode: 'plan', goal: '   ', availableMinutes: 60 }).ok, false)
  assert.equal(validateRequestPayload({ mode: 'plan', goal: 'Math', availableMinutes: 5 }).ok, false)
  assert.equal(validateRequestPayload({ mode: 'breakdown', subject: '' }).ok, false)
  assert.equal(validateRequestPayload({ mode: 'breakdown', subject: 'Bio', targetMinutes: 999 }).ok, false)
  assert.equal(validateRequestPayload({ mode: 'insights' }).ok, false)
  assert.equal(
    validateRequestPayload({ mode: 'insights', historySummary: { completionRate: 150 } }).ok,
    false
  )
})

test('validateRequestPayload accepts valid plan, breakdown, and insights payloads', () => {
  const plan = validateRequestPayload({ mode: 'plan', goal: 'Calculus Ch 3', availableMinutes: 60 })
  assert.equal(plan.ok, true)
  assert.equal(plan.value.goal, 'Calculus Ch 3')

  const breakdown = validateRequestPayload({ mode: 'breakdown', subject: 'Organic Chemistry', targetMinutes: 25 })
  assert.equal(breakdown.ok, true)

  const insights = validateRequestPayload({
    mode: 'insights',
    historySummary: {
      totalSessions: 4,
      completedSessions: 3,
      totalFocusedMinutes: 75,
      completionRate: 75,
      currentStreak: 2,
      activeDays: 2,
      topSubjects: [{ subject: 'Calculus', focusedMinutes: 50, completedSessions: 2 }],
      completionByDuration: [{ duration: 25, completionRate: 75, totalSessions: 4 }],
    },
  })
  assert.equal(insights.ok, true)
})

test('parseAndValidateModelResponse rejects malformed JSON and out-of-range durations instead of clamping', () => {
  assert.equal(parseAndValidateModelResponse('plan', '').ok, false)
  assert.equal(parseAndValidateModelResponse('plan', '{not-json').ok, false)
  assert.equal(
    parseAndValidateModelResponse(
      'plan',
      JSON.stringify({
        summary: 'Study plan',
        blocks: [{ subject: 'Math', duration: 999, rationale: 'Practice', subtasks: ['Read'] }],
      })
    ).ok,
    false
  )
  assert.equal(
    parseAndValidateModelResponse(
      'breakdown',
      JSON.stringify({
        subject: 'Physics',
        recommendedDuration: 2,
        subtasks: ['Step 1', 'Step 2'],
        tip: 'Focus',
      })
    ).ok,
    false
  )
  assert.equal(
    parseAndValidateModelResponse(
      'insights',
      JSON.stringify({
        headline: 'Steady progress',
        recommendedDuration: 25,
        observations: [],
        nextAction: 'Start a 25m block',
      })
    ).ok,
    false
  )
})

test('coachHandler enforces method, origin check, body limit, API key, and sanitized errors', async () => {
  const handler = createCoachHandler({
    env: { GEMINI_API_KEY: 'test-key' },
    generateContent: async ({ model }) => ({
      text: JSON.stringify({
        subject: 'Biology',
        recommendedDuration: 25,
        subtasks: ['Review diagrams', 'Solve 5 questions'],
        tip: `Start with ${model}`,
      }),
    }),
  })

  // GET rejected
  const getRes = createMockRes()
  await handler({ method: 'GET', headers: {} }, getRes)
  assert.equal(getRes.statusCode, 405)

  // Disallowed browser origin rejected
  const originRes = createMockRes()
  await handler({ method: 'POST', headers: { origin: 'https://evil.example', host: 'startstudy.app' }, body: {} }, originRes)
  assert.equal(originRes.statusCode, 403)

  // Oversized body rejected
  const bigRes = createMockRes()
  await handler(
    { method: 'POST', headers: {}, body: { mode: 'breakdown', subject: 'x'.repeat(MAX_BODY_BYTES + 10) } },
    bigRes
  )
  assert.equal(bigRes.statusCode, 413)

  // Missing API key returns sanitized 503
  const noKeyHandler = createCoachHandler({ env: {} })
  const noKeyRes = createMockRes()
  await noKeyHandler({ method: 'POST', headers: {}, body: { mode: 'breakdown', subject: 'Math' } }, noKeyRes)
  assert.equal(noKeyRes.statusCode, 503)

  // Valid request uses default gemini-3.5-flash-lite model
  const okRes = createMockRes()
  await handler({ method: 'POST', headers: {}, body: { mode: 'breakdown', subject: 'Biology' } }, okRes)
  assert.equal(okRes.statusCode, 200)
  assert.equal(okRes.body.model, DEFAULT_MODEL)
  assert.equal(okRes.body.data.recommendedDuration, 25)

  // Upstream failure returns sanitized 502 without leaking internal error message
  const failHandler = createCoachHandler({
    env: { GEMINI_API_KEY: 'secret-key-should-not-leak' },
    generateContent: async () => {
      throw new Error('Upstream failure with secret-key-should-not-leak')
    },
  })
  const failRes = createMockRes()
  await failHandler({ method: 'POST', headers: {}, body: { mode: 'breakdown', subject: 'Biology' } }, failRes)
  assert.equal(failRes.statusCode, 502)
  assert.equal(JSON.stringify(failRes.body).includes('secret-key-should-not-leak'), false)

  // AI_COACH_ENABLED=false kill switch returns 503
  const disabledHandler = createCoachHandler({
    env: { GEMINI_API_KEY: 'test-key', AI_COACH_ENABLED: 'false' },
  })
  const disabledRes = createMockRes()
  await disabledHandler({ method: 'POST', headers: {}, body: { mode: 'breakdown', subject: 'Biology' } }, disabledRes)
  assert.equal(disabledRes.statusCode, 503)

  // Rate limiter enforces 429 with Retry-After header
  let allow = true
  const limitedHandler = createCoachHandler({
    env: { GEMINI_API_KEY: 'test-key' },
    checkRateLimit: () => allow,
  })
  allow = false
  const limitedRes = createMockRes()
  await limitedHandler({ method: 'POST', headers: {}, body: { mode: 'breakdown', subject: 'Biology' } }, limitedRes)
  assert.equal(limitedRes.statusCode, 429)
  assert.equal(limitedRes.headers['retry-after'], '60')
})
