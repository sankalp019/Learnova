import { Pause, Play, X } from 'lucide-react'
import { Link } from 'react-router'
import { useSessions } from '../sessions/sessionsContext'

function formatTime(seconds) {
  if (seconds <= 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function Focus() {
  const { sessions, toggleTimer } = useSessions()
  const current = sessions.find(s => s.status === 'running') ?? sessions.find(s => s.status === 'paused')
  const isRunning = current?.status === 'running'

  return (
    <main className="flex min-h-dvh flex-col bg-background font-sans text-foreground">
      <header className="flex items-center justify-end p-4">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground no-underline transition-colors hover:bg-surface hover:text-foreground"
        >
          <X size={16} aria-hidden="true" />
          Exit focus
        </Link>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pb-16 text-center">
        {current ? (
          <>
            <p className="text-sm text-muted-foreground">{current.subject}</p>
            <p className="font-mono text-7xl font-medium tracking-tight tabular-nums md:text-8xl" aria-live="off">
              {formatTime(current.remaining)}
            </p>
            <button
              type="button"
              onClick={() => toggleTimer(current.id)}
              className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {isRunning ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              {isRunning ? 'Pause' : 'Resume'}
            </button>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">No session in progress</h1>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground text-pretty">
              Start a session from Home and it shows up here. The full immersive focus view comes in Stage 4.
            </p>
            <Link to="/" className="text-sm font-medium text-primary no-underline hover:underline">Go to Home</Link>
          </>
        )}
      </section>
    </main>
  )
}
