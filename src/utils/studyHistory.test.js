import test from 'node:test'
import assert from 'node:assert/strict'
import {
  SESSION_KEY_PREFIX,
  formatDateKey,
  getLastNDaysKeys,
  normalizeSubtasks,
  safeParseSessions,
  summarizeStudyHistory,
} from './studyHistory.js'

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial))
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
  }
}

test('summarizeStudyHistory returns zeroed summary for empty or missing storage', () => {
  const now = new Date(2026, 11, 5, 10, 0, 0)
  const emptySummary = summarizeStudyHistory({ days: 30, now, storage: createMemoryStorage() })
  assert.equal(emptySummary.days, 30)
  assert.equal(emptySummary.activeDays, 0)
  assert.equal(emptySummary.totalSessions, 0)
  assert.equal(emptySummary.completedSessions, 0)
  assert.equal(emptySummary.totalFocusedMinutes, 0)
  assert.equal(emptySummary.completionRate, 0)
  assert.equal(emptySummary.currentStreak, 0)
  assert.equal(emptySummary.dailyActivity.length, 30)
  assert.deepEqual(emptySummary.topSubjects, [])
  assert.deepEqual(emptySummary.completionByDuration, [])

  const noStorage = summarizeStudyHistory({ days: 7, now, storage: null })
  assert.equal(noStorage.days, 7)
  assert.equal(noStorage.totalSessions, 0)
})

test('summarizeStudyHistory aggregates metrics, subjects, durations, and streak across 30 days', () => {
  const now = new Date(2026, 11, 5, 14, 0, 0)
  const keys = getLastNDaysKeys(30, now)
  const today = keys[29]
  const yesterday = keys[28]
  const twoDaysAgo = keys[27]
  const outOfRange = formatDateKey(new Date(2026, 10, 1))

  const storage = createMemoryStorage({
    [SESSION_KEY_PREFIX + outOfRange]: JSON.stringify([
      { id: 'old', subject: 'Old Topic', duration: 60, status: 'completed' },
    ]),
    [SESSION_KEY_PREFIX + twoDaysAgo]: JSON.stringify([
      { id: '1', subject: 'Calculus', duration: 25, status: 'completed' },
      { id: '2', subject: 'Physics', duration: 60, status: 'paused' },
    ]),
    [SESSION_KEY_PREFIX + yesterday]: JSON.stringify([
      { id: '3', subject: 'calculus', duration: 25, status: 'completed' },
    ]),
    [SESSION_KEY_PREFIX + today]: JSON.stringify([
      { id: '4', subject: 'Biology', duration: 45, status: 'completed', subtasks: [{ id: 's1', text: 'Read Ch 2', done: true }] },
      { id: '5', subject: 'Calculus', duration: 25, status: 'pending' },
    ]),
  })

  const summary = summarizeStudyHistory({ days: 30, now, storage })
  assert.equal(summary.totalSessions, 5)
  assert.equal(summary.completedSessions, 3)
  assert.equal(summary.totalFocusedMinutes, 95)
  assert.equal(summary.completionRate, 60)
  assert.equal(summary.activeDays, 3)
  assert.equal(summary.currentStreak, 3)

  assert.deepEqual(summary.topSubjects[0], {
    subject: 'Calculus',
    totalSessions: 3,
    completedSessions: 2,
    focusedMinutes: 50,
  })
  assert.deepEqual(summary.topSubjects[1], {
    subject: 'Biology',
    totalSessions: 1,
    completedSessions: 1,
    focusedMinutes: 45,
  })

  assert.deepEqual(summary.completionByDuration, [
    { duration: 25, totalSessions: 3, completedSessions: 2, completionRate: 67 },
    { duration: 45, totalSessions: 1, completedSessions: 1, completionRate: 100 },
    { duration: 60, totalSessions: 1, completedSessions: 0, completionRate: 0 },
  ])
})

test('currentStreak preserves streak ending yesterday when today has no completed sessions yet', () => {
  const now = new Date(2026, 11, 5, 8, 0, 0)
  const keys = getLastNDaysKeys(5, now)
  const storage = createMemoryStorage({
    [SESSION_KEY_PREFIX + keys[2]]: JSON.stringify([{ duration: 25, status: 'completed' }]),
    [SESSION_KEY_PREFIX + keys[3]]: JSON.stringify([{ duration: 25, status: 'completed' }]),
    [SESSION_KEY_PREFIX + keys[4]]: JSON.stringify([{ duration: 25, status: 'pending' }]),
  })

  const summary = summarizeStudyHistory({ days: 5, now, storage })
  assert.equal(summary.currentStreak, 2)
})

test('safeParseSessions and storage errors handle malformed data without throwing', () => {
  assert.deepEqual(safeParseSessions('{bad json'), [])
  assert.deepEqual(safeParseSessions('{"not":"an array"}'), [])
  assert.deepEqual(
    safeParseSessions(JSON.stringify([null, 'x', { duration: -5, status: 'completed' }, { duration: 25, status: 'completed' }])),
    [{ duration: 25, status: 'completed' }]
  )

  const throwingStorage = {
    getItem() {
      throw new Error('SecurityError')
    },
  }
  const summary = summarizeStudyHistory({ days: 3, now: new Date(2026, 11, 5), storage: throwingStorage })
  assert.equal(summary.totalSessions, 0)
})

test('normalizeSubtasks sanitizes optional subtasks safely', () => {
  assert.deepEqual(normalizeSubtasks(undefined), [])
  assert.deepEqual(
    normalizeSubtasks([{ text: '  Outline essay  ', done: 1 }, { text: '   ' }, null]),
    [{ id: 'sub-1', text: 'Outline essay', done: true }]
  )
})

test('summarizeStudyHistory uses live overrides before localStorage flushes', () => {
  const now = new Date('2026-12-05T12:00:00')
  const storage = createMemoryStorage({})
  const summary = summarizeStudyHistory({
    days: 7,
    now,
    storage,
    overrides: {
      '2026-12-05': [
        { id: 's1', subject: 'Algorithms', duration: 25, status: 'completed' },
      ],
    },
  })
  assert.equal(summary.completedSessions, 1)
  assert.equal(summary.totalFocusedMinutes, 25)
  assert.equal(summary.currentStreak, 1)
  assert.equal(summary.topSubjects[0].subject, 'Algorithms')
})

test('study history uses actual focused minutes when a session ends early', () => {
  const now = new Date(2026, 11, 5, 14, 0, 0)
  const today = formatDateKey(now)
  const storage = createMemoryStorage({})
  const summary = summarizeStudyHistory({
    days: 1,
    now,
    storage,
    overrides: {
      [today]: [
        { id: 'early', subject: 'Algorithms', duration: 25, focusedMinutes: 12, status: 'completed' },
      ],
    },
  })
  assert.equal(summary.totalFocusedMinutes, 12)
  assert.equal(summary.dailyActivity[0].focusedMinutes, 12)
  assert.equal(summary.topSubjects[0].focusedMinutes, 12)
})
