// App.jsx – StartStudy premium dashboard
import { useState, useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import AddSessionForm from './AddSessionForm'
import SessionCard from './SessionCard'
import { LogoIcon, CalendarIcon, TargetIcon, CheckCircleIcon, ClockIcon, ChevronDownIcon, SparklesIcon } from './Icons'
import './premium.css'

function todayKey() {
  const d = new Date()
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}

function totalMinutes(sessions) {
  return sessions.filter(s => s.status === 'completed').reduce((acc, s) => acc + s.duration, 0)
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export default function App() {
  const today = todayKey()
  const [sessions, setSessions] = useLocalStorage('startstudy-sessions-' + today, [])
  const [showCompleted, setShowCompleted] = useState(true)
  const activeSessions = sessions.filter(s => s.status !== 'completed')
  const completedSessions = sessions.filter(s => s.status === 'completed')

  function handleAdd({ subject, duration }) {
    const newSession = { id: uid(), subject, duration, remaining: duration * 60, status: 'pending', createdAt: Date.now(), completedAt: null }
    setSessions(prev => [newSession, ...prev])
  }

  const handleTick = useCallback((id) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== id || s.status !== 'running') return s
      const remaining = s.remaining - 1
      return remaining <= 0 ? { ...s, remaining: 0, status: 'completed', completedAt: Date.now() } : { ...s, remaining }
    }))
  }, [setSessions])

  const handleToggleTimer = useCallback((id) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== id) return s
      if (s.status === 'running') return { ...s, status: 'paused' }
      if (s.status === 'pending' || s.status === 'paused') return { ...s, status: 'running' }
      return s
    }))
  }, [setSessions])

  const handleComplete = useCallback((id) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, status: 'completed', completedAt: Date.now() } : s))
  }, [setSessions])

  const handleDelete = useCallback((id) => {
    setSessions(prev => prev.filter(s => s.id !== id))
  }, [setSessions])

  const totalMins = totalMinutes(sessions)
  const doneCount = completedSessions.length
  const activeCount = activeSessions.length
  const completionRate = sessions.length ? Math.round(doneCount / sessions.length * 100) : 0
  const progress = Math.min(100, Math.round(totalMins / 120 * 100))

  return (
    <div className="premium-app">
      <aside className="sidebar">
        <a className="brand-lockup" href="#today" aria-label="StartStudy home">
          <span className="brand-mark"><LogoIcon size={22} /></span>
          <span><strong>StartStudy</strong><small>STUDY SPACE</small></span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="side-link active" href="#today"><span className="nav-symbol">◫</span><span>Today</span><span className="nav-count">{sessions.length}</span></a>
          <a className="side-link" href="#sessions"><span className="nav-symbol">◷</span><span>Sessions</span></a>
          <a className="side-link" href="#progress"><span className="nav-symbol">↗</span><span>Progress</span></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-focus-card">
            <span className="focus-orb"><SparklesIcon size={15} /></span>
            <strong>Small steps add up.</strong>
            <p>One focused session is all it takes to build momentum.</p>
          </div>
          <div className="sidebar-user">
            <div className="user-avatar">S</div>
            <div><strong>Your study space</strong><small>Personal workspace</small></div>
            <span className="user-menu-dot">•••</span>
          </div>
        </div>
      </aside>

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
              <p>A little progress, every day. Let's make this session a good one.</p>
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
                  <div><span className="section-eyebrow">YOUR WORK</span><h2>Today's sessions <span className="heading-count">{activeCount}</span></h2></div>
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
                    {activeSessions.map(session => <SessionCard key={session.id} session={session} onTick={handleTick} onToggleTimer={handleToggleTimer} onComplete={handleComplete} onDelete={handleDelete} />)}
                  </div>
                )}
              </section>

              {completedSessions.length > 0 && (
                <section className="completed-section">
                  <button type="button" className="completed-accordion-btn" onClick={() => setShowCompleted(v => !v)} aria-expanded={showCompleted}>
                    <div className="accordion-left"><CheckCircleIcon size={16} className="accordion-icon" /><span className="accordion-title">Completed today</span><span className="completed-count-pill">{doneCount}</span></div>
                    <div className="accordion-right"><span className="accordion-subtext">{totalMins} min focused</span><span className={`accordion-chevron ${showCompleted ? 'chevron-open' : ''}`}><ChevronDownIcon size={15} /></span></div>
                  </button>
                  {showCompleted && <div className="sessions-list completed-list">{completedSessions.map(session => <SessionCard key={session.id} session={session} onTick={handleTick} onToggleTimer={handleToggleTimer} onComplete={handleComplete} onDelete={handleDelete} />)}</div>}
                </section>
              )}
              <footer className="premium-footer">STARTSTUDY <span>·</span> A LITTLE PROGRESS, EVERY DAY</footer>
            </div>

            <aside className="right-column" id="plan-session">
              <AddSessionForm onAdd={handleAdd} />
              <div className="right-note">
                <div className="note-icon"><SparklesIcon size={15} /></div>
                <div><strong>Focus tip</strong><p>Put your phone away, choose one clear task, and give it your full attention.</p></div>
              </div>
              <div className="goal-card">
                <div className="goal-card-top"><span>DAILY INTENTION</span><span className="goal-spark">✦</span></div>
                <h3>Show up for yourself.</h3>
                <p>Consistency beats intensity. Every minute you invest matters.</p>
                <div className="goal-divider" />
                <div className="goal-stat"><span>Today's focus</span><strong>{totalMins} min</strong></div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}
