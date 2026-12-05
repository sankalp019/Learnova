import test from 'node:test'
import assert from 'node:assert/strict'
import { getTaskProgressCredit, resetSessionForAnotherRun } from './sessionProgress.js'

const session = {
  id: 'session-1',
  duration: 25,
  taskId: 'task-1',
}

test('linked task credit is calculated once for a completed run', () => {
  assert.deepEqual(getTaskProgressCredit(session, 12), {
    totalCreditedMinutes: 12,
    additionalMinutes: 12,
  })
  assert.deepEqual(getTaskProgressCredit({
    ...session,
    taskProgressAppliedMinutes: 12,
  }, 12), {
    totalCreditedMinutes: 12,
    additionalMinutes: 0,
  })
})

test('resetting a completed session preserves prior credit and allows only new focus to count', () => {
  const reset = resetSessionForAnotherRun({
    ...session,
    status: 'completed',
    taskProgressAppliedMinutes: 12,
  })
  assert.equal(reset.taskProgressRunBaseMinutes, 12)
  assert.equal(reset.remaining, 1500)
  assert.equal(reset.status, 'pending')
  assert.deepEqual(getTaskProgressCredit(reset, 8), {
    totalCreditedMinutes: 20,
    additionalMinutes: 8,
  })
})

test('legacy sessions without credit metadata remain compatible', () => {
  assert.deepEqual(getTaskProgressCredit(session, 25), {
    totalCreditedMinutes: 25,
    additionalMinutes: 25,
  })
})
