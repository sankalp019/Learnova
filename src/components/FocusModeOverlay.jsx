// FocusModeOverlay.jsx – Distraction-free v0 Focus Mode
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Check, Pause, Play, RotateCcw, X } from 'lucide-react'

function formatClock(seconds) {
  if (seconds <= 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function FocusModeOverlay({
  session,
  onClose,
  onToggleTimer,
  onReset,
  onComplete,
  onToggleSubtask,
  onPlanSession,
}) {
  const [confirmingExit, setConfirmingExit] = useState(false)

  const isRunning = session?.status === 'running'
  const isPaused = session?.status === 'paused'
  const isCompleted = session?.status === 'completed'
  const totalSeconds = (session?.duration || 25) * 60
  const remaining = session?.remaining ?? totalSeconds
  const elapsed = Math.max(0, totalSeconds - remaining)
  const pct = isCompleted ? 100 : Math.min(100, Math.max(0, Math.round((elapsed / totalSeconds) * 100)))
  const subtasks = Array.isArray(session?.subtasks) ? session.subtasks : []

  function requestExit() {
    if (isRunning && !confirmingExit) {
      setConfirmingExit(true)
      return
    }
    onClose()
  }

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (confirmingExit) {
          setConfirmingExit(false)
        } else if (isRunning) {
          setConfirmingExit(true)
        } else {
          onClose()
        }
        return
      }

      if (e.code === 'Space' && session && !isCompleted) {
        const tag = e.target?.tagName
        if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'A') return
        e.preventDefault()
        onToggleTimer(session.id)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [confirmingExit, isRunning, isCompleted, session, onClose, onToggleTimer])

  const statusLabel = isRunning
    ? 'In progress'
    : isPaused
      ? 'Paused'
      : isCompleted
        ? 'Completed'
        : 'Ready'

  return (
    <motion.div
      className="focus-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Focus Mode"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
    >
      <header className="focus-overlay-topbar">
        <div className="focus-overlay-brand">
          {session ? (
            <>
              <span className={`focus-status-dot ${isRunning ? 'is-running' : ''}`} aria-hidden="true" />
              <span>{statusLabel}</span>
              <span className="focus-overlay-sep">·</span>
              <span className="focus-overlay-meta">{session.duration} min</span>
            </>
          ) : (
            <span>Focus Mode</span>
          )}
        </div>

        <button
          type="button"
          className="focus-exit-link"
          onClick={requestExit}
        >
          <X size={16} aria-hidden="true" />
          <span>Exit focus</span>
          <kbd className="kbd-hint">Esc</kbd>
        </button>
      </header>

      {confirmingExit && isRunning && (
        <div className="focus-exit-confirm" role="alertdialog" aria-label="Confirm exit while timer is running">
          <span>Session timer is running. Exit Focus Mode?</span>
          <div className="focus-exit-confirm-actions">
            <button
              type="button"
              className="btn btn-xs btn-secondary"
              onClick={() => setConfirmingExit(false)}
            >
              Keep focusing
            </button>
            <button
              type="button"
              className="btn btn-xs btn-secondary"
              onClick={() => {
                onToggleTimer(session.id)
                onClose()
              }}
            >
              Pause &amp; exit
            </button>
            <button
              type="button"
              className="btn btn-xs btn-primary"
              onClick={onClose}
            >
              Exit (keep running)
            </button>
          </div>
        </div>
      )}

      <main className="focus-overlay-body">
        {!session ? (
          <div className="focus-empty-minimal">
            <h1>No session in progress</h1>
            <p>
              Start or queue a study session from Home or Learning and it will appear here.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose()
                onPlanSession?.()
              }}
            >
              Plan a session
            </button>
          </div>
        ) : (
          <>
            <p className="focus-subject-label">{session.subject}</p>

            <p className="focus-clock-hero tabular" aria-live="off">
              {isCompleted ? '00:00' : formatClock(remaining)}
            </p>

            <div className="focus-progress-wrap" aria-label={`Session progress: ${pct}% elapsed`}>
              <div className="focus-progress-track">
                <div
                  className={`focus-progress-fill ${isCompleted ? 'is-done' : ''}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="focus-progress-meta tabular">
                {isCompleted ? 'Session completed' : `${pct}% elapsed`}
              </span>
            </div>

            {!isCompleted ? (
              <div className="focus-controls">
                <button
                  type="button"
                  className={`btn focus-primary-btn ${isRunning ? 'btn-pause' : 'btn-primary'}`}
                  onClick={() => onToggleTimer(session.id)}
                >
                  {isRunning ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  <span>{isRunning ? 'Pause' : isPaused ? 'Resume' : 'Start'}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onComplete(session.id)}
                >
                  <Check size={15} aria-hidden="true" />
                  <span>Complete session</span>
                </button>

                {(isRunning || isPaused || remaining < totalSeconds) && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => onReset(session.id)}
                    aria-label="Reset timer"
                    title="Reset timer"
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div className="focus-controls">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onClose}
                >
                  Back to workspace
                </button>
              </div>
            )}

            {subtasks.length > 0 && (
              <div className="focus-subtasks-minimal">
                <div className="focus-subtasks-head">
                  <span>Steps</span>
                  <span className="tabular">
                    {subtasks.filter(t => t.done).length}/{subtasks.length}
                  </span>
                </div>
                <ul className="subtask-list" aria-label="Focus session subtasks">
                  {subtasks.map(task => (
                    <li key={task.id} className={`subtask-item ${task.done ? 'done' : ''}`}>
                      <label className="subtask-label">
                        <input
                          type="checkbox"
                          checked={Boolean(task.done)}
                          onChange={() => onToggleSubtask?.(session.id, task.id)}
                        />
                        <span>{task.text}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!isCompleted && (
              <p className="focus-shortcut-hint">
                Press <kbd className="kbd-hint">Space</kbd> to {isRunning ? 'pause' : 'start'} · <kbd className="kbd-hint">Esc</kbd> to exit
              </p>
            )}
          </>
        )}
      </main>
    </motion.div>
  )
}
