const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const PRIORITIES = new Set(['low', 'normal', 'high'])
const ENERGY_LEVELS = new Set(['low', 'medium', 'high'])
const TASK_STATUSES = new Set(['todo', 'in_progress', 'done'])
const TASK_TYPES = new Set(['assignment', 'learning', 'revision', 'practice'])

export function isValidDateKey(value) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function normalizeTask(task, index = 0) {
  if (!task || typeof task !== 'object') return null
  const title = typeof task.title === 'string' ? task.title.trim() : ''
  if (!title) return null

  const estimatedMinutes = Number(task.estimatedMinutes)
  if (!Number.isFinite(estimatedMinutes) || estimatedMinutes < 5) return null

  const dueDate = isValidDateKey(task.dueDate) ? task.dueDate : null
  const priority = PRIORITIES.has(task.priority) ? task.priority : 'normal'
  const energyDemand = ENERGY_LEVELS.has(task.energyDemand) ? task.energyDemand : 'medium'
  const status = TASK_STATUSES.has(task.status) ? task.status : 'todo'
  const type = TASK_TYPES.has(task.type) ? task.type : 'learning'

  return {
    id: typeof task.id === 'string' && task.id.trim() ? task.id : `task-${index + 1}`,
    title,
    subjectId: typeof task.subjectId === 'string' ? task.subjectId : '',
    topicId: typeof task.topicId === 'string' ? task.topicId : '',
    type,
    dueDate,
    estimatedMinutes: Math.min(600, Math.round(estimatedMinutes)),
    remainingMinutes: Number.isFinite(Number(task.remainingMinutes))
      ? Math.max(0, Math.min(600, Math.round(Number(task.remainingMinutes))))
      : Math.min(600, Math.round(estimatedMinutes)),
    priority,
    energyDemand,
    status,
    createdAt: Number.isFinite(Number(task.createdAt)) ? Number(task.createdAt) : 0,
    completedAt: Number.isFinite(Number(task.completedAt)) ? Number(task.completedAt) : null,
  }
}

export function normalizeTasks(tasks) {
  if (!Array.isArray(tasks)) return []
  return tasks.map(normalizeTask).filter(Boolean)
}

export function getTaskRemainingMinutes(task) {
  if (!task || task.status === 'done') return 0
  const remaining = Number(task.remainingMinutes)
  if (Number.isFinite(remaining)) return Math.max(0, remaining)
  const estimate = Number(task.estimatedMinutes)
  return Number.isFinite(estimate) ? Math.max(0, estimate) : 0
}

export function updateTaskProgress(task, completedMinutes) {
  const normalized = normalizeTask(task)
  if (!normalized) return null
  const amount = Number(completedMinutes)
  if (!Number.isFinite(amount) || amount <= 0) return normalized

  const remainingMinutes = Math.max(0, getTaskRemainingMinutes(normalized) - Math.round(amount))
  return {
    ...normalized,
    remainingMinutes,
    status: remainingMinutes === 0 ? 'done' : 'in_progress',
    completedAt: remainingMinutes === 0 ? Date.now() : null,
  }
}
