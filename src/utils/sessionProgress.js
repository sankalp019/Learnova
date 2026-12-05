export function getTaskProgressCredit(session, focusedMinutes) {
  const runBase = Number.isFinite(Number(session?.taskProgressRunBaseMinutes))
    ? Math.max(0, Math.floor(Number(session.taskProgressRunBaseMinutes)))
    : 0
  const alreadyApplied = Number.isFinite(Number(session?.taskProgressAppliedMinutes))
    ? Math.max(0, Math.floor(Number(session.taskProgressAppliedMinutes)))
    : 0
  const currentRun = Math.max(0, Math.floor(Number(focusedMinutes) || 0))
  const totalCreditedMinutes = Math.max(alreadyApplied, runBase + currentRun)

  return {
    totalCreditedMinutes,
    additionalMinutes: Math.max(0, totalCreditedMinutes - alreadyApplied),
  }
}

export function resetSessionForAnotherRun(session) {
  const alreadyApplied = Number.isFinite(Number(session?.taskProgressAppliedMinutes))
    ? Math.max(0, Math.floor(Number(session.taskProgressAppliedMinutes)))
    : 0

  return {
    ...session,
    remaining: Math.max(0, Number(session.duration) || 0) * 60,
    endsAt: null,
    status: 'pending',
    completedAt: null,
    focusedMinutes: 0,
    taskProgressRunBaseMinutes: alreadyApplied,
  }
}
