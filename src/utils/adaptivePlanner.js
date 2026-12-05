import { getTaskRemainingMinutes, normalizeTasks } from './learningTasks.js'

const PRIORITY_WEIGHT = { high: 3, normal: 2, low: 1 }
const ENERGY_WEIGHT = { high: 3, medium: 2, low: 1 }
const MAX_BLOCK_MINUTES = 50
const BREAK_MINUTES = 10
const MIN_BLOCK_MINUTES = 5

function dayDistance(from, to) {
  if (!to) return 999
  const start = new Date(from + 'T00:00:00Z').getTime()
  const end = new Date(to + 'T00:00:00Z').getTime()
  return Math.round((end - start) / 86400000)
}

function taskScore(task, date, energyLevel) {
  const daysUntilDue = dayDistance(date, task.dueDate)
  const urgency = task.dueDate
    ? daysUntilDue < 0 ? 8 : daysUntilDue === 0 ? 7 : daysUntilDue === 1 ? 5 : daysUntilDue <= 3 ? 3 : 1
    : 0
  const priority = PRIORITY_WEIGHT[task.priority] || 2
  const energyFit = ENERGY_WEIGHT[task.energyDemand] === ENERGY_WEIGHT[energyLevel]
    ? 1
    : ENERGY_WEIGHT[task.energyDemand] < ENERGY_WEIGHT[energyLevel] ? 0.5 : -0.5
  const typeWeight = task.type === 'assignment' ? 1.5 : task.type === 'revision' ? 1 : 0
  return urgency * 4 + priority * 2 + energyFit + typeWeight
}

function sortTasks(tasks, date, energyLevel) {
  return [...tasks].sort((a, b) => (
    taskScore(b, date, energyLevel) - taskScore(a, date, energyLevel) ||
    getTaskRemainingMinutes(a) - getTaskRemainingMinutes(b) ||
    a.createdAt - b.createdAt
  ))
}

export function buildAdaptivePlan({
  tasks = [],
  availableMinutes = 120,
  date = new Date().toISOString().slice(0, 10),
  energyLevel = 'medium',
  maxBlockMinutes = MAX_BLOCK_MINUTES,
  breakMinutes = BREAK_MINUTES,
} = {}) {
  const budget = Number.isFinite(Number(availableMinutes))
    ? Math.max(0, Math.floor(Number(availableMinutes)))
    : 0
  const safeMaxBlock = Math.max(MIN_BLOCK_MINUTES, Math.min(MAX_BLOCK_MINUTES, Math.floor(maxBlockMinutes) || MAX_BLOCK_MINUTES))
  const safeBreak = Math.max(0, Math.min(20, Math.floor(breakMinutes) || 0))
  const normalized = normalizeTasks(tasks)
    .filter(task => task.status !== 'done' && getTaskRemainingMinutes(task) >= MIN_BLOCK_MINUTES)
  const ordered = sortTasks(normalized, date, energyLevel)

  const remaining = new Map(ordered.map(task => [task.id, getTaskRemainingMinutes(task)]))
  const blocks = []
  let elapsedMinutes = 0
  let focusedMinutes = 0
  let focusSinceBreak = 0

  for (const task of ordered) {
    while ((remaining.get(task.id) || 0) >= MIN_BLOCK_MINUTES) {
      const needsBreak = focusSinceBreak >= safeMaxBlock
      if (needsBreak) {
        if (elapsedMinutes + safeBreak + MIN_BLOCK_MINUTES > budget) break
        if (safeBreak > 0) {
          blocks.push({
            id: `break-${blocks.length + 1}`,
            type: 'break',
            title: 'Take a short break',
            duration: safeBreak,
            taskId: null,
            startsAtMinute: elapsedMinutes,
          })
          elapsedMinutes += safeBreak
        }
        focusSinceBreak = 0
      }

      const timeLeft = budget - elapsedMinutes
      const duration = Math.min(
        remaining.get(task.id),
        safeMaxBlock,
        timeLeft
      )
      if (duration < MIN_BLOCK_MINUTES) break

      blocks.push({
        id: `block-${blocks.length + 1}`,
        type: 'study',
        title: task.title,
        duration,
        taskId: task.id,
        subjectId: task.subjectId,
        topicId: task.topicId,
        taskType: task.type,
        startsAtMinute: elapsedMinutes,
      })
      elapsedMinutes += duration
      focusedMinutes += duration
      focusSinceBreak += duration
      remaining.set(task.id, remaining.get(task.id) - duration)
    }
  }

  const scheduledByTask = new Map()
  for (const block of blocks) {
    if (block.type === 'study') {
      scheduledByTask.set(block.taskId, (scheduledByTask.get(block.taskId) || 0) + block.duration)
    }
  }

  const unscheduled = ordered
    .map(task => {
      const minutes = remaining.get(task.id) || 0
      if (minutes <= 0) return null
      return {
        taskId: task.id,
        title: task.title,
        remainingMinutes: minutes,
        reason: elapsedMinutes >= budget ? 'time_budget_reached' : 'not_enough_time_for_block',
      }
    })
    .filter(Boolean)

  return {
    date,
    energyLevel,
    availableMinutes: budget,
    plannedMinutes: elapsedMinutes,
    focusedMinutes,
    breakMinutes: elapsedMinutes - focusedMinutes,
    blocks,
    unscheduled,
    scheduledTaskCount: scheduledByTask.size,
    unscheduledTaskCount: unscheduled.length,
  }
}

export function buildRecoveryPlan({
  tasks = [],
  availableMinutes = 0,
  date = new Date().toISOString().slice(0, 10),
  energyLevel = 'medium',
} = {}) {
  return buildAdaptivePlan({ tasks, availableMinutes, date, energyLevel })
}
