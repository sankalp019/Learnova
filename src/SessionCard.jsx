// SessionCard.jsx – Individual study session card with live timer, AI breakdown, and Focus Mode
import { useState } from 'react'
import {
  PlayIcon,
  PauseIcon,
  CheckIcon,
  TrashIcon,
  ResetIcon,
  SparklesIcon,
  MaximizeIcon,
} from './Icons'
import { requestSessionBreakdown } from './utils/coachClient'

function formatTime(seconds) {
  if (seconds <= 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function StatusBadge({ status }) {
  const configs = {
    pending:   { label: 'Ready',       className: 'badge-pending', dotClass: 'dot-pending' },
    running:   { label: 'In Progress', className: 'badge-running', dotClass: 'dot-running' },
    paused:    { label: 'Paused',      className: 'badge-paused',  dotClass: 'dot-paused' },
    completed: { label: 'Completed',   className: 'badge-done',    dotClass: 'dot-done' },
  }
  const config = configs[status] || configs.pending

  return (
    <span className={`session-status-badge ${config.className}`}>
      <span className={`status-dot ${config.dotClass}`} aria-hidden="true" />
      {config.label}
    </span>
  )
}

export default function SessionCard({
  session,
  onToggleTimer,
  onReset,
  onComplete,
  onDelete,
  onToggleSubtask,
  onUpdateSubtasks,
  onEnterFocus,
  historySummary,
  spotlight = false,
}) {
  const [breakingDown, setBreakingDown] = useState(false)
  const [coachError, setCoachError] = useState('')

  const isCompleted = session.status === 'completed'
  const isRunning   = session.status === 'running'
  const isPaused    = session.status === 'paused'
  const timeLeft    = session.remaining

  // Calculate session elapsed progress percentage
  const totalSeconds = session.duration * 60
  const elapsedSeconds = Math.max(0, totalSeconds - (timeLeft ?? 0))
  const progressPercent = isCompleted
    ? 100
    : Math.min(100, Math.max(0, Math.round((elapsedSeconds / totalSeconds) * 100)))

  const subtasks = Array.isArray(session.subtasks) ? session.subtasks : []

  async function handleBreakdown() {
    if (breakingDown || !onUpdateSubtasks) return
    setBreakingDown(true)
    setCoachError('')
    try {
      const result = await requestSessionBreakdown({
        subject: session.subject,
        targetMinutes: session.duration,
        historySummary,
      })
      const items = (result.data?.subtasks || []).map((text, idx) => ({
        id: `sub-${Date.now().toString(36)}-${idx}`,
        text,
        done: false,
      }))
      if (items.length > 0) {
        onUpdateSubtasks(session.id, items)
      }
    } catch (err) {
      setCoachError(err.message || 'Could not generate steps.')
    } finally {
      setBreakingDown(false)
    }
  }

  return (
    <div
      className={`session-card ${isRunning ? 'running' : ''} ${isPaused ? 'paused' : ''} ${isCompleted ? 'completed' : ''} ${spotlight ? 'spotlight' : ''}`}
    >
      {/* Subject and metadata */}
      <div className="session-subject-col">
        <div className="session-header-row">
          <h3 className="session-subject" title={session.subject}>
            {session.subject}
          </h3>
          <StatusBadge status={session.status} />
        </div>
        <div className="session-meta">
          <span className="meta-item">{session.duration} min planned</span>
          {isCompleted && session.completedAt && (
            <span className="meta-item finished-time">
              Finished at {new Date(session.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          {!isCompleted && isRunning && (
            <span className="meta-item progress-text">{progressPercent}% elapsed</span>
          )}
        </div>

        {subtasks.length > 0 && (
          <ul className="subtask-list" aria-label="Session subtasks">
            {subtasks.map(task => (
              <li key={task.id} className={`subtask-item ${task.done ? 'done' : ''}`}>
                <label className="subtask-label">
                  <input
                    type="checkbox"
                    checked={Boolean(task.done)}
                    disabled={!onToggleSubtask}
                    onChange={() => onToggleSubtask?.(session.id, task.id)}
                  />
                  <span>{task.text}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
        {coachError && (
          <p className="card-inline-error" role="alert">
            {coachError}
          </p>
        )}
      </div>

      {/* Countdown Timer */}
      <div className="timer-col">
        <div
          className={`timer-display ${isRunning ? 'timer-running' : ''} ${isPaused ? 'timer-paused' : ''} ${isCompleted ? 'timer-done' : ''}`}
        >
          {isCompleted ? 'Done' : formatTime(timeLeft)}
        </div>
        <span className="timer-label">
          {isCompleted ? 'Recorded' : isRunning ? 'Remaining' : isPaused ? 'Paused' : 'Duration'}
        </span>
      </div>

      {/* Action buttons */}
      <div className="session-actions">
        {!isCompleted ? (
          <>
            <button
              type="button"
              className={`btn btn-control ${isRunning ? 'btn-pause' : 'btn-start'}`}
              onClick={() => onToggleTimer(session.id)}
              title={isRunning ? 'Pause timer' : isPaused ? 'Resume timer' : 'Start timer'}
              aria-label={isRunning ? 'Pause timer' : isPaused ? 'Resume timer' : 'Start timer'}
            >
              {isRunning ? (
                <>
                  <PauseIcon size={13} />
                  <span className="btn-text">Pause</span>
                </>
              ) : (
                <>
                  <PlayIcon size={13} />
                  <span className="btn-text">{isPaused ? 'Resume' : 'Start'}</span>
                </>
              )}
            </button>

            {!isCompleted && (isRunning || isPaused || timeLeft < totalSeconds) && (
              <button
                type="button"
                className="btn btn-control btn-reset"
                onClick={() => onReset(session.id)}
                title="Reset timer"
                aria-label="Reset timer"
              >
                <ResetIcon size={14} />
              </button>
            )}

            <button
              type="button"
              className="btn btn-control btn-complete"
              onClick={() => onComplete(session.id)}
              title="Mark session as complete"
              aria-label="Mark session as complete"
            >
              <CheckIcon size={14} />
            </button>

            {onUpdateSubtasks && (
              <button
                type="button"
                className="btn btn-control btn-coach-mini"
                onClick={handleBreakdown}
                disabled={breakingDown}
                title={subtasks.length > 0 ? 'Regenerate AI steps' : 'Break down with AI Coach'}
                aria-label={subtasks.length > 0 ? 'Regenerate AI steps' : 'Break down with AI Coach'}
              >
                <SparklesIcon size={13} />
              </button>
            )}

            {onEnterFocus && (
              <button
                type="button"
                className="btn btn-control btn-focus-mini"
                onClick={() => onEnterFocus(session.id)}
                title="Open in Focus Mode"
                aria-label="Open in Focus Mode"
              >
                <MaximizeIcon size={13} />
              </button>
            )}

            <button
              type="button"
              className="btn btn-control btn-delete"
              onClick={() => onDelete(session.id)}
              title="Delete session"
              aria-label="Delete session"
            >
              <TrashIcon size={14} />
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-control btn-delete"
            onClick={() => onDelete(session.id)}
            title="Remove from history"
            aria-label="Remove from history"
          >
            <TrashIcon size={14} />
          </button>
        )}
      </div>

      {/* Subtle progress track along the card base */}
      <div className="session-progress-track" aria-hidden="true">
        <div
          className={`session-progress-fill ${isCompleted ? 'fill-done' : isRunning ? 'fill-running' : 'fill-paused'}`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  )
}
