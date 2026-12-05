// SessionsView.jsx – Learning workspace: filterable queue, subject filter, subtasks & AI breakdown
import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import SessionCard from './SessionCard'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
]

export default function SessionsView({
  sessions,
  activeSessions,
  completedSessions,
  onTick,
  onToggleTimer,
  onReset,
  onComplete,
  onDelete,
  onToggleSubtask,
  onUpdateSubtasks,
  onEnterFocus,
  historySummary,
  onPlanClick,
}) {
  const [filter, setFilter] = useState('all')
  const [subjectQuery, setSubjectQuery] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('all')

  const subjects = useMemo(() => {
    const map = new Map()
    for (const s of sessions) {
      const name = typeof s.subject === 'string' ? s.subject.trim() : ''
      if (!name) continue
      const key = name.toLowerCase()
      if (!map.has(key)) map.set(key, name)
    }
    return Array.from(map.values())
  }, [sessions])

  const statusSessions =
    filter === 'active'
      ? activeSessions
      : filter === 'completed'
        ? completedSessions
        : sessions

  const visibleSessions = useMemo(() => {
    const q = subjectQuery.trim().toLowerCase()
    return statusSessions.filter(s => {
      const subj = (s.subject || '').trim()
      if (selectedSubject !== 'all' && subj.toLowerCase() !== selectedSubject.toLowerCase()) {
        return false
      }
      if (q && !subj.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [statusSessions, selectedSubject, subjectQuery])

  const counts = {
    all: sessions.length,
    active: activeSessions.length,
    completed: completedSessions.length,
  }

  return (
    <div className="sessions-view">
      <section className="page-header">
        <div>
          <p className="page-subtitle">Today&apos;s queue, subtasks &amp; study log</p>
          <h1>Learning</h1>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter sessions">
          {FILTERS.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              className={`filter-tab ${filter === tab.id ? 'active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="filter-count tabular">{counts[tab.id]}</span>
            </button>
          ))}
        </div>
      </section>

      {sessions.length > 0 && (
        <section className="learning-toolbar" aria-label="Filter by subject">
          <div className="learning-search-wrap">
            <Search size={14} className="learning-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="form-input learning-search-input"
              placeholder="Filter by subject or topic..."
              value={subjectQuery}
              onChange={e => setSubjectQuery(e.target.value)}
              aria-label="Filter sessions by subject or topic"
            />
          </div>

          {subjects.length > 1 && (
            <div className="subject-chips" role="group" aria-label="Topic filters">
              <button
                type="button"
                className={`preset-chip ${selectedSubject === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedSubject('all')}
              >
                All topics
              </button>
              {subjects.map(subj => (
                <button
                  key={subj}
                  type="button"
                  className={`preset-chip ${selectedSubject.toLowerCase() === subj.toLowerCase() ? 'active' : ''}`}
                  onClick={() => setSelectedSubject(subj)}
                >
                  {subj}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="desk-panel" aria-label="Filtered study sessions">
        {visibleSessions.length === 0 ? (
          <div className="desk-empty">
            <h3>
              {subjectQuery.trim() || selectedSubject !== 'all'
                ? 'No sessions match that topic filter.'
                : filter === 'completed'
                  ? 'No completed sessions yet.'
                  : filter === 'active'
                    ? 'No active sessions queued.'
                    : 'No sessions planned for today.'}
            </h3>
            <p>
              {subjectQuery.trim() || selectedSubject !== 'all'
                ? 'Clear the topic filter to see all sessions.'
                : filter === 'completed'
                  ? 'Finish a study block from Home to see it logged here.'
                  : 'Add a focused study block to get started.'}
            </p>
            {subjectQuery.trim() || selectedSubject !== 'all' ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSubjectQuery('')
                  setSelectedSubject('all')
                }}
              >
                Clear filter
              </button>
            ) : (
              filter !== 'completed' && (
                <button type="button" className="btn btn-secondary" onClick={onPlanClick}>
                  Plan a session
                </button>
              )
            )}
          </div>
        ) : (
          <div className="sessions-list">
            {visibleSessions.map(session => (
              <SessionCard
                key={session.id}
                session={session}
                onTick={onTick}
                onToggleTimer={onToggleTimer}
                onReset={onReset}
                onComplete={onComplete}
                onDelete={onDelete}
                onToggleSubtask={onToggleSubtask}
                onUpdateSubtasks={onUpdateSubtasks}
                onEnterFocus={onEnterFocus}
                historySummary={historySummary}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
