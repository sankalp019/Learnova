// studyHistory.js – Aggregates multi-day study sessions from localStorage

export const SESSION_KEY_PREFIX = 'startstudy-sessions-'
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

export function formatDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function getLastNDaysKeys(days = 30, now = new Date()) {
  const count = Number.isFinite(days) && days > 0 ? Math.floor(days) : 30
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const keys = []
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const d = new Date(base)
    d.setDate(base.getDate() - offset)
    keys.push(formatDateKey(d))
  }
  return keys
}

export function normalizeSubtasks(subtasks) {
  if (!Array.isArray(subtasks)) return []
  return subtasks
    .filter(item => item && typeof item.text === 'string' && item.text.trim().length > 0)
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `sub-${idx + 1}`,
      text: item.text.trim(),
      done: Boolean(item.done),
    }))
}

export function safeParseSessions(raw) {
  if (typeof raw !== 'string' || !raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(item => (
      item &&
      typeof item === 'object' &&
      typeof item.duration === 'number' &&
      Number.isFinite(item.duration) &&
      item.duration > 0 &&
      typeof item.status === 'string'
    ))
  } catch {
    return []
  }
}

function readDaySessions(dateKey, storage, overrides) {
  if (!DATE_KEY_RE.test(dateKey)) return []
  if (overrides && Object.prototype.hasOwnProperty.call(overrides, dateKey) && Array.isArray(overrides[dateKey])) {
    return overrides[dateKey].filter(item => (
      item &&
      typeof item === 'object' &&
      typeof item.duration === 'number' &&
      Number.isFinite(item.duration) &&
      item.duration > 0 &&
      typeof item.status === 'string'
    ))
  }
  if (!storage || typeof storage.getItem !== 'function') {
    return []
  }
  try {
    return safeParseSessions(storage.getItem(SESSION_KEY_PREFIX + dateKey))
  } catch {
    return []
  }
}

function computeStreak(dailyActivity) {
  if (!dailyActivity.length) return 0
  const lastIdx = dailyActivity.length - 1
  // If today has no completed sessions yet, count consecutive days ending yesterday.
  let idx = dailyActivity[lastIdx].completedSessions > 0 ? lastIdx : lastIdx - 1
  let streak = 0
  while (idx >= 0 && dailyActivity[idx].completedSessions > 0) {
    streak += 1
    idx -= 1
  }
  return streak
}

export function summarizeStudyHistory({
  days = 30,
  now = new Date(),
  storage = typeof globalThis !== 'undefined' ? globalThis.localStorage : undefined,
  overrides = undefined,
} = {}) {
  const dateKeys = getLastNDaysKeys(days, now)
  const dailyActivity = []
  const subjectMap = new Map()
  const durationMap = new Map()

  let totalSessions = 0
  let completedSessions = 0
  let totalFocusedMinutes = 0
  let activeDays = 0

  for (const date of dateKeys) {
    const daySessions = readDaySessions(date, storage, overrides)
    let dayCompleted = 0
    let dayFocused = 0

    for (const session of daySessions) {
      totalSessions += 1
      const isCompleted = session.status === 'completed'
      const focusedMinutes = Number.isFinite(session.focusedMinutes) && session.focusedMinutes >= 0
        ? session.focusedMinutes
        : session.duration
      if (isCompleted) {
        completedSessions += 1
        totalFocusedMinutes += focusedMinutes
        dayCompleted += 1
        dayFocused += focusedMinutes
      }

      const rawSubject = typeof session.subject === 'string' ? session.subject.trim() : ''
      if (rawSubject) {
        const key = rawSubject.toLowerCase()
        const existing = subjectMap.get(key) ?? {
          subject: rawSubject,
          totalSessions: 0,
          completedSessions: 0,
          focusedMinutes: 0,
        }
        existing.totalSessions += 1
        if (isCompleted) {
          existing.completedSessions += 1
          existing.focusedMinutes += focusedMinutes
        }
        subjectMap.set(key, existing)
      }

      const durEntry = durationMap.get(session.duration) ?? {
        duration: session.duration,
        totalSessions: 0,
        completedSessions: 0,
      }
      durEntry.totalSessions += 1
      if (isCompleted) {
        durEntry.completedSessions += 1
      }
      durationMap.set(session.duration, durEntry)
    }

    if (dayCompleted > 0) activeDays += 1
    dailyActivity.push({
      date,
      totalSessions: daySessions.length,
      completedSessions: dayCompleted,
      focusedMinutes: dayFocused,
    })
  }

  const completionRate = totalSessions > 0
    ? Math.round((completedSessions / totalSessions) * 100)
    : 0

  const topSubjects = Array.from(subjectMap.values())
    .sort((a, b) =>
      b.focusedMinutes - a.focusedMinutes ||
      b.completedSessions - a.completedSessions ||
      b.totalSessions - a.totalSessions
    )
    .slice(0, 10)

  const completionByDuration = Array.from(durationMap.values())
    .map(entry => ({
      ...entry,
      completionRate: entry.totalSessions > 0
        ? Math.round((entry.completedSessions / entry.totalSessions) * 100)
        : 0,
    }))
    .sort((a, b) => a.duration - b.duration)

  return {
    days: dateKeys.length,
    activeDays,
    totalSessions,
    completedSessions,
    totalFocusedMinutes,
    completionRate,
    currentStreak: computeStreak(dailyActivity),
    dailyActivity,
    topSubjects,
    completionByDuration,
  }
}
