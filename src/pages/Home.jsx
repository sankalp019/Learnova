// Home.jsx – the original Today dashboard, moved unchanged into the new app shell
import { useState } from 'react'
import { useSessions } from '../sessions/sessionsContext'
import AddSessionForm from '../AddSessionForm'
import SessionCard from '../SessionCard'
import { CalendarIcon, TargetIcon, CheckCircleIcon, ClockIcon, ChevronDownIcon, SparklesIcon } from '../Icons'

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}

function totalMinutes(sessions) {
  return sessions.filter(s => s.status === 'completed').reduce((acc, s) => acc + s.duration, 0)
}

export default function Home() {
  const { today, sessions, addSession, toggleTimer, completeSession, deleteSession } = useSessions()
  const [showCompleted, setShowCompleted] = useState(true)
  const activeSessions = sessions.filter(s => s.status !== 'completed')
  const completedSessions = sessions.filter(s => s.status === 'completed')

  const totalMins = totalMinutes(sessions)
  const doneCount = completedSessions.length
  const activeCount = activeSessions.length
  const completionRate = sessions.length ? Math.round(doneCount / sessions.length * 100) : 0
  const progress = Math.min(100, Math.round(totalMins / 120 * 100))

  const cardProps = { onToggleTimer: toggleTimer, onComplete: completeSession, onDelete: deleteSession }

  return (
    <main className="main-panel" id="today">
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <strong>Today</strong></div>
        <div className="topbar-date"><CalendarIcon size={15} /><span>{formatDate(today)}</span></div>
      </header>

      <div className="page-content">
        <section className="welcome-row">
          <div>
            <div className="welcome-kicker"><span className="live-dot" /> YOUR DAILY RESET</div>
            <h1>Make today <span>count.</span></h1>
            <p>A little progress, every day. Let&apos;s make this session a good one.</p>
          </div>
          <div className="welcome-date-card">
            <span className="date-card-label">DAILY FOCUS</span>
            <strong>{totalMins}<small> / 120 min</small></strong>
            <div className="daily-progress"><span style={{ width: progress + '%' }} /></div>
            <span className="date-card-foot">{progress}% of a 2-hour goal</span>
          </div>
        </section>

        <section className="stats-grid" aria-label="Study statistics" id="progress">
          <article className="metric-card">
            <div className="metric-top"><span>Sessions planned</span><span className="metric-icon blue"><TargetIcon size={17} /></span></div>
            <div className="metric-value">{sessions.length}<small>today</small></div>
            <div className="metric-foot">{activeCount} still to complete</div>
          </article>
          <article className="metric-card">
            <div className="metric-top"><span>Completed</span><span className="metric-icon green"><CheckCircleIcon size={17} /></span></div>
            <div className="metric-value">{doneCount}<small>sessions</small></div>
            <div className="metric-foot">{sessions.length ? completionRate + '% completion rate' : 'Your first win awaits'}</div>
          </article>
          <article className="metric-card">
            <div className="metric-top"><span>Time focused</span><span className="metric-icon cyan"><ClockIcon size={17} /></span></div>
            <div className="metric-value">{totalMins < 60 ? totalMins + 'm' : (totalMins / 60).toFixed(1) + 'h'}<small>today</small></div>
            <div className="metric-foot">{totalMins ? totalMins + ' minutes logged' : 'Target: 2 hours'}</div>
          </article>
        </section>

        <div className="workspace-grid">
          <div className="primary-column">
            <section className="section-block" id="sessions" aria-label="Study sessions">
              <div className="section-heading-row">
                <div><span className="section-eyebrow">YOUR WORK</span><h2>Today&apos;s sessions <span className="heading-count">{activeCount}</span></h2></div>
                <span className="section-status"><span className="live-dot" /> {activeCount ? 'In progress' : 'Ready when you are'}</span>
              </div>

              {activeSessions.length === 0 ? (
                <div className="premium-empty">
                  <div className="empty-icon"><TargetIcon size={23} /></div>
                  <h3>Your focus space is clear.</h3>
                  <p>Add a study session to get started. Keep it small, keep it consistent.</p>
                  <a href="#plan-session" className="empty-link">Plan your first session <span>↗</span></a>
                </div>
              ) : (
                <div className="sessions-list">
                  {activeSessions.map(session => <SessionCard key={session.id} session={session} {...cardProps} />)}
                </div>
              )}
            </section>

            {completedSessions.length > 0 && (
              <section className="completed-section">
                <button type="button" className="completed-accordion-btn" onClick={() => setShowCompleted(v => !v)} aria-expanded={showCompleted}>
                  <div className="accordion-left"><CheckCircleIcon size={16} className="accordion-icon" /><span className="accordion-title">Completed today</span><span className="completed-count-pill">{doneCount}</span></div>
                  <div className="accordion-right"><span className="accordion-subtext">{totalMins} min focused</span><span className={`accordion-chevron ${showCompleted ? 'chevron-open' : ''}`}><ChevronDownIcon size={15} /></span></div>
                </button>
                {showCompleted && <div className="sessions-list completed-list">{completedSessions.map(session => <SessionCard key={session.id} session={session} {...cardProps} />)}</div>}
              </section>
            )}
            <footer className="premium-footer">STARTSTUDY <span>·</span> A LITTLE PROGRESS, EVERY DAY</footer>
          </div>

          <aside className="right-column" id="plan-session">
            <AddSessionForm onAdd={addSession} />
            <div className="right-note">
              <div className="note-icon"><SparklesIcon size={15} /></div>
              <div><strong>Focus tip</strong><p>Put your phone away, choose one clear task, and give it your full attention.</p></div>
            </div>
            <div className="goal-card">
              <div className="goal-card-top"><span>DAILY INTENTION</span><span className="goal-spark">✦</span></div>
              <h3>Show up for yourself.</h3>
              <p>Consistency beats intensity. Every minute you invest matters.</p>
              <div className="goal-divider" />
              <div className="goal-stat"><span>Today&apos;s focus</span><strong>{totalMins} min</strong></div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
