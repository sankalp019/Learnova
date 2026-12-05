// coachClient.js – Frontend client for /api/coach

export function buildHistorySummary(history) {
  if (!history || typeof history !== 'object') return undefined

  const topSubjects = Array.isArray(history.topSubjects)
    ? history.topSubjects
        .filter(item => item && typeof item.subject === 'string' && item.subject.trim())
        .slice(0, 5)
        .map(item => ({
          subject: item.subject.trim().slice(0, 80),
          focusedMinutes: Math.max(0, Math.round(item.focusedMinutes || 0)),
          completedSessions: Math.max(0, Math.round(item.completedSessions || 0)),
        }))
    : []

  const completionByDuration = Array.isArray(history.completionByDuration)
    ? history.completionByDuration
        .filter(item => item && Number.isInteger(item.duration) && item.duration >= 5 && item.duration <= 120)
        .slice(0, 6)
        .map(item => ({
          duration: item.duration,
          completionRate: Math.min(100, Math.max(0, Math.round(item.completionRate || 0))),
          totalSessions: Math.max(0, Math.round(item.totalSessions || 0)),
        }))
    : []

  return {
    totalSessions: Math.max(0, Math.round(history.totalSessions || 0)),
    completedSessions: Math.max(0, Math.round(history.completedSessions || 0)),
    totalFocusedMinutes: Math.max(0, Math.round(history.totalFocusedMinutes || 0)),
    completionRate: Math.min(100, Math.max(0, Math.round(history.completionRate || 0))),
    currentStreak: Math.max(0, Math.round(history.currentStreak || 0)),
    activeDays: Math.max(0, Math.round(history.activeDays || 0)),
    topSubjects,
    completionByDuration,
  }
}

async function postCoach(payload, signal) {
  const response = await fetch('/api/coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  })

  let body = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    throw new Error(body?.error || `AI Coach request failed (${response.status}).`)
  }

  if (!body || !body.data) {
    throw new Error('AI Coach returned an empty response.')
  }

  return body
}

export function requestStudyPlan({ goal, availableMinutes, historySummary, signal }) {
  return postCoach(
    {
      mode: 'plan',
      goal: goal.trim(),
      availableMinutes: Math.round(availableMinutes),
      ...(historySummary ? { historySummary } : {}),
    },
    signal
  )
}

export function requestSessionBreakdown({ subject, targetMinutes, historySummary, signal }) {
  return postCoach(
    {
      mode: 'breakdown',
      subject: subject.trim(),
      ...(targetMinutes ? { targetMinutes: Math.round(targetMinutes) } : {}),
      ...(historySummary ? { historySummary } : {}),
    },
    signal
  )
}

export function requestStudyInsights({ historySummary, signal }) {
  return postCoach(
    {
      mode: 'insights',
      historySummary,
    },
    signal
  )
}
