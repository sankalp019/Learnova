// coachCore.js – Validation, schemas, and prompts for /api/coach
import { Type } from '@google/genai'

export const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
export const VALID_MODES = new Set(['plan', 'breakdown', 'insights'])
export const MAX_BODY_BYTES = 16 * 1024
export const MAX_OUTPUT_TOKENS = 800
export const MIN_DURATION = 5
export const MAX_DURATION = 120

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function isNonEmptyString(value, maxLen) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLen
}

function isIntInRange(value, min, max) {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

function validateHistorySummary(summary) {
  if (summary === undefined) return { ok: true, value: null }
  if (!isPlainObject(summary)) {
    return { ok: false, error: 'historySummary must be an object.' }
  }

  const numericFields = [
    ['totalSessions', 0, 10000],
    ['completedSessions', 0, 10000],
    ['totalFocusedMinutes', 0, 1000000],
    ['completionRate', 0, 100],
    ['currentStreak', 0, 3650],
    ['activeDays', 0, 365],
  ]

  const clean = {}
  for (const [field, min, max] of numericFields) {
    if (summary[field] !== undefined) {
      if (!isIntInRange(summary[field], min, max)) {
        return { ok: false, error: `historySummary.${field} must be an integer between ${min} and ${max}.` }
      }
      clean[field] = summary[field]
    }
  }

  if (summary.topSubjects !== undefined) {
    if (!Array.isArray(summary.topSubjects) || summary.topSubjects.length > 5) {
      return { ok: false, error: 'historySummary.topSubjects must be an array of at most 5 items.' }
    }
    clean.topSubjects = []
    for (const item of summary.topSubjects) {
      if (
        !isPlainObject(item) ||
        !isNonEmptyString(item.subject, 80) ||
        !isIntInRange(item.focusedMinutes, 0, 100000) ||
        !isIntInRange(item.completedSessions, 0, 1000)
      ) {
        return { ok: false, error: 'historySummary.topSubjects contains an invalid entry.' }
      }
      clean.topSubjects.push({
        subject: item.subject.trim(),
        focusedMinutes: item.focusedMinutes,
        completedSessions: item.completedSessions,
      })
    }
  }

  if (summary.completionByDuration !== undefined) {
    if (!Array.isArray(summary.completionByDuration) || summary.completionByDuration.length > 6) {
      return { ok: false, error: 'historySummary.completionByDuration must be an array of at most 6 items.' }
    }
    clean.completionByDuration = []
    for (const item of summary.completionByDuration) {
      if (
        !isPlainObject(item) ||
        !isIntInRange(item.duration, MIN_DURATION, MAX_DURATION) ||
        !isIntInRange(item.completionRate, 0, 100) ||
        !isIntInRange(item.totalSessions, 0, 10000)
      ) {
        return { ok: false, error: 'historySummary.completionByDuration contains an invalid entry.' }
      }
      clean.completionByDuration.push({
        duration: item.duration,
        completionRate: item.completionRate,
        totalSessions: item.totalSessions,
      })
    }
  }

  return { ok: true, value: clean }
}

export function validateRequestPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' }
  }

  if (typeof body.mode !== 'string' || !VALID_MODES.has(body.mode)) {
    return { ok: false, error: 'Unsupported mode. Expected "plan", "breakdown", or "insights".' }
  }

  const historyResult = validateHistorySummary(body.historySummary)
  if (!historyResult.ok) return historyResult

  if (body.mode === 'plan') {
    if (!isNonEmptyString(body.goal, 240)) {
      return { ok: false, error: 'goal must be a non-empty string (max 240 characters).' }
    }
    if (!isIntInRange(body.availableMinutes, 10, 480)) {
      return { ok: false, error: 'availableMinutes must be an integer between 10 and 480.' }
    }
    return {
      ok: true,
      value: {
        mode: 'plan',
        goal: body.goal.trim(),
        availableMinutes: body.availableMinutes,
        historySummary: historyResult.value,
      },
    }
  }

  if (body.mode === 'breakdown') {
    if (!isNonEmptyString(body.subject, 120)) {
      return { ok: false, error: 'subject must be a non-empty string (max 120 characters).' }
    }
    if (body.targetMinutes !== undefined && !isIntInRange(body.targetMinutes, MIN_DURATION, MAX_DURATION)) {
      return { ok: false, error: 'targetMinutes must be an integer between 5 and 120.' }
    }
    return {
      ok: true,
      value: {
        mode: 'breakdown',
        subject: body.subject.trim(),
        targetMinutes: body.targetMinutes ?? null,
        historySummary: historyResult.value,
      },
    }
  }

  // insights
  if (!historyResult.value) {
    return { ok: false, error: 'historySummary is required for insights mode.' }
  }
  return {
    ok: true,
    value: {
      mode: 'insights',
      historySummary: historyResult.value,
    },
  }
}

export function getResponseSchema(mode) {
  if (mode === 'plan') {
    return {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        blocks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              duration: { type: Type.INTEGER },
              rationale: { type: Type.STRING },
              subtasks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['subject', 'duration', 'rationale', 'subtasks'],
          },
        },
      },
      required: ['summary', 'blocks'],
    }
  }

  if (mode === 'breakdown') {
    return {
      type: Type.OBJECT,
      properties: {
        subject: { type: Type.STRING },
        recommendedDuration: { type: Type.INTEGER },
        subtasks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        tip: { type: Type.STRING },
      },
      required: ['subject', 'recommendedDuration', 'subtasks', 'tip'],
    }
  }

  return {
    type: Type.OBJECT,
    properties: {
      headline: { type: Type.STRING },
      recommendedDuration: { type: Type.INTEGER },
      observations: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      nextAction: { type: Type.STRING },
    },
    required: ['headline', 'recommendedDuration', 'observations', 'nextAction'],
  }
}

export function buildPrompt(input) {
  const historyNote = input.historySummary
    ? `Recent 30-day summary: ${JSON.stringify(input.historySummary)}`
    : 'No prior study history provided.'

  if (input.mode === 'plan') {
    return [
      'You are StartStudy Coach. Create a realistic, focused study plan.',
      `Goal: ${input.goal}`,
      `Available minutes: ${input.availableMinutes}`,
      historyNote,
      'Return 1 to 6 study blocks. Each block duration must be an integer between 5 and 120 minutes, with 1 to 4 concrete subtasks.',
    ].join('\n')
  }

  if (input.mode === 'breakdown') {
    return [
      'You are StartStudy Coach. Break this study subject into 2 to 5 concrete, actionable subtasks.',
      `Subject: ${input.subject}`,
      input.targetMinutes ? `Target duration: ${input.targetMinutes} minutes` : 'Recommend a duration between 5 and 120 minutes.',
      historyNote,
    ].join('\n')
  }

  return [
    'You are StartStudy Coach. Analyze this student study history summary and give calm, practical coaching.',
    historyNote,
    'Provide a concise headline, recommendedDuration (integer 5-120), 1 to 3 observations, and 1 concrete nextAction.',
  ].join('\n')
}

export function parseAndValidateModelResponse(mode, rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Model returned an empty response.' }
  }

  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return { ok: false, error: 'Model returned malformed JSON.' }
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Model response must be a JSON object.' }
  }

  if (mode === 'plan') {
    if (!isNonEmptyString(parsed.summary, 300)) {
      return { ok: false, error: 'Invalid plan summary.' }
    }
    if (!Array.isArray(parsed.blocks) || parsed.blocks.length < 1 || parsed.blocks.length > 6) {
      return { ok: false, error: 'Plan blocks must contain 1 to 6 items.' }
    }
    const blocks = []
    for (const block of parsed.blocks) {
      if (
        !isPlainObject(block) ||
        !isNonEmptyString(block.subject, 100) ||
        !isIntInRange(block.duration, MIN_DURATION, MAX_DURATION) ||
        !isNonEmptyString(block.rationale, 240) ||
        !Array.isArray(block.subtasks) ||
        block.subtasks.length < 1 ||
        block.subtasks.length > 4 ||
        !block.subtasks.every(t => isNonEmptyString(t, 120))
      ) {
        return { ok: false, error: 'Plan contains an invalid study block.' }
      }
      blocks.push({
        subject: block.subject.trim(),
        duration: block.duration,
        rationale: block.rationale.trim(),
        subtasks: block.subtasks.map(t => t.trim()),
      })
    }
    return { ok: true, data: { summary: parsed.summary.trim(), blocks } }
  }

  if (mode === 'breakdown') {
    if (
      !isNonEmptyString(parsed.subject, 120) ||
      !isIntInRange(parsed.recommendedDuration, MIN_DURATION, MAX_DURATION) ||
      !Array.isArray(parsed.subtasks) ||
      parsed.subtasks.length < 2 ||
      parsed.subtasks.length > 5 ||
      !parsed.subtasks.every(t => isNonEmptyString(t, 120)) ||
      !isNonEmptyString(parsed.tip, 240)
    ) {
      return { ok: false, error: 'Invalid breakdown response.' }
    }
    return {
      ok: true,
      data: {
        subject: parsed.subject.trim(),
        recommendedDuration: parsed.recommendedDuration,
        subtasks: parsed.subtasks.map(t => t.trim()),
        tip: parsed.tip.trim(),
      },
    }
  }

  if (mode === 'insights') {
    if (
      !isNonEmptyString(parsed.headline, 160) ||
      !isIntInRange(parsed.recommendedDuration, MIN_DURATION, MAX_DURATION) ||
      !Array.isArray(parsed.observations) ||
      parsed.observations.length < 1 ||
      parsed.observations.length > 3 ||
      !parsed.observations.every(o => isNonEmptyString(o, 220)) ||
      !isNonEmptyString(parsed.nextAction, 220)
    ) {
      return { ok: false, error: 'Invalid insights response.' }
    }
    return {
      ok: true,
      data: {
        headline: parsed.headline.trim(),
        recommendedDuration: parsed.recommendedDuration,
        observations: parsed.observations.map(o => o.trim()),
        nextAction: parsed.nextAction.trim(),
      },
    }
  }

  return { ok: false, error: 'Unsupported mode.' }
}
