import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeTask, normalizeTasks, updateTaskProgress } from './learningTasks.js'
import { buildAdaptivePlan, buildRecoveryPlan } from './adaptivePlanner.js'

const today = '2026-12-05'

function task(overrides = {}) {
  return {
    id: 'task-1',
    title: 'Complete DSA assignment',
    type: 'assignment',
    dueDate: today,
    estimatedMinutes: 60,
    remainingMinutes: 60,
    priority: 'high',
    energyDemand: 'medium',
    status: 'todo',
    ...overrides,
  }
}

test('normalizeTask rejects empty titles and invalid estimates', () => {
  assert.equal(normalizeTask(task({ title: '  ' })), null)
  assert.equal(normalizeTask(task({ estimatedMinutes: 0 })), null)
  assert.equal(normalizeTasks([task(), null, task({ title: '' })]).length, 1)
})

test('normalizeTask applies safe defaults and preserves supported fields', () => {
  const result = normalizeTask({ title: '  Revise arrays  ', estimatedMinutes: 25 })
  assert.equal(result.title, 'Revise arrays')
  assert.equal(result.type, 'learning')
  assert.equal(result.priority, 'normal')
  assert.equal(result.remainingMinutes, 25)
  assert.equal(result.status, 'todo')
})

test('updateTaskProgress reduces remaining work and marks completion', () => {
  const halfway = updateTaskProgress(task(), 20)
  assert.equal(halfway.remainingMinutes, 40)
  assert.equal(halfway.status, 'in_progress')
  const done = updateTaskProgress(halfway, 40)
  assert.equal(done.remainingMinutes, 0)
  assert.equal(done.status, 'done')
})

test('adaptive plan respects the available-time budget and splits long work', () => {
  const result = buildAdaptivePlan({
    tasks: [task({ estimatedMinutes: 90, remainingMinutes: 90 })],
    availableMinutes: 70,
    date: today,
  })
  assert.ok(result.plannedMinutes <= 70)
  assert.equal(result.focusedMinutes, 60)
  assert.equal(result.breakMinutes, 10)
  assert.equal(result.unscheduled[0].remainingMinutes, 30)
})

test('adaptive plan inserts a break before another focus block when budget allows', () => {
  const result = buildAdaptivePlan({
    tasks: [task({ estimatedMinutes: 100, remainingMinutes: 100 })],
    availableMinutes: 120,
    date: today,
  })
  assert.equal(result.focusedMinutes, 100)
  assert.equal(result.breakMinutes, 10)
  assert.equal(result.plannedMinutes, 110)
  assert.deepEqual(result.blocks.map(block => block.type), ['study', 'break', 'study'])
})

test('due and high-priority tasks are scheduled before lower-priority future work', () => {
  const result = buildAdaptivePlan({
    tasks: [
      task({ id: 'future', title: 'Read optional chapter', dueDate: '2026-12-20', priority: 'low', estimatedMinutes: 25, remainingMinutes: 25 }),
      task({ id: 'due', title: 'Submit assignment', dueDate: today, priority: 'high', estimatedMinutes: 25, remainingMinutes: 25 }),
    ],
    availableMinutes: 25,
    date: today,
  })
  assert.equal(result.blocks[0].taskId, 'due')
  assert.equal(result.unscheduled[0].taskId, 'future')
})

test('completed tasks are excluded and recovery rebuilds only remaining work', () => {
  const result = buildRecoveryPlan({
    tasks: [
      task({ id: 'done', status: 'done', remainingMinutes: 0 }),
      task({ id: 'left', title: 'Finish revision', type: 'revision', dueDate: null, estimatedMinutes: 30 }),
    ],
    availableMinutes: 20,
    date: today,
    energyLevel: 'low',
  })
  assert.equal(result.blocks.length, 1)
  assert.equal(result.blocks[0].taskId, 'left')
  assert.equal(result.focusedMinutes, 20)
})

test('invalid or negative budgets produce an empty plan without throwing', () => {
  const result = buildAdaptivePlan({ tasks: [task()], availableMinutes: -10, date: today })
  assert.equal(result.plannedMinutes, 0)
  assert.equal(result.blocks.length, 0)
  assert.equal(result.unscheduled.length, 1)
})

test('short remaining effort is still schedulable instead of disappearing', () => {
  const result = buildAdaptivePlan({
    tasks: [task({ estimatedMinutes: 25, remainingMinutes: 3 })],
    availableMinutes: 5,
    date: today,
  })
  assert.equal(result.focusedMinutes, 3)
  assert.equal(result.unscheduled.length, 0)
})
