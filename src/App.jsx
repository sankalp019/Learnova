// App.jsx – Learnova Workspace
import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import {
  BookOpenText,
  Flame,
  House,
  PenLine,
  Plus,
  Target,
  Timer,
  Check,
  ClipboardList,
  Moon,
  Sun,
} from 'lucide-react'
import { useLocalStorage } from './useLocalStorage'
import { normalizeSubtasks, summarizeStudyHistory } from './utils/studyHistory'
import AddSessionForm from './AddSessionForm'
import SessionCard from './SessionCard'
import SessionsView from './SessionsView'
import ProgressView from './ProgressView'
import PracticeView from './components/PracticeView'
import FocusModeOverlay from './components/FocusModeOverlay'
import PlannerView from './components/PlannerView'
import LibraryView from './components/LibraryView'
import { normalizeTasks, updateTaskProgress } from './utils/learningTasks'
import { getTaskProgressCredit, resetSessionForAnotherRun } from './utils/sessionProgress'
import LandingPage from './LandingPage'
import LoginPage from './LoginPage'
import AccountPanel from './components/AccountPanel'
import { supabase } from './lib/supabase'
import './workspace-theme.css'
import {
  LogoIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  PlayIcon,
  PauseIcon,
} from './Icons'

const NAV_ITEMS = [
  { id: 'today', label: 'Home', icon: House, href: '#today' },
  { id: 'sessions', label: 'Learning', icon: BookOpenText, href: '#learning' },
  { id: 'planner', label: 'Plan', icon: ClipboardList, href: '#planner' },
  { id: 'library', label: 'Library', icon: BookOpenText, href: '#library' },
  { id: 'practice', label: 'Practice', icon: PenLine, href: '#practice' },
  { id: 'progress', label: 'Mastery', icon: Target, href: '#mastery' },
]

function todayKey() {
  const d = new Date()
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}

function totalMinutes(sessions) {
  return sessions.filter(s => s.status === 'completed').reduce((acc, s) => acc + (s.focusedMinutes ?? s.duration), 0)
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function completeSession(session, now = Date.now(), focusedSeconds = session.duration * 60) {
  return {
    ...session,
    remaining: 0,
    endsAt: null,
    status: 'completed',
    completedAt: now,
    focusedMinutes: Math.floor(Math.max(0, focusedSeconds) / 60),
  }
}

function computeRemaining(session, now = Date.now()) {
  if (typeof session.endsAt === 'number') {
    return Math.max(0, Math.ceil((session.endsAt - now) / 1000))
  }
  return Math.max(0, (session.remaining ?? 0) - 1)
}

function formatClock(seconds) {
  if (seconds <= 0) return '00:00'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const DEFAULT_TITLE = 'Learnova — Learning Workspace'
const EMPTY_SESSIONS = []
const DAILY_GOAL_MINUTES = 120

function formatMinutesShort(minutes) {
  if (minutes < 60) return `${minutes}m`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

function heatLevel(minutes) {
  if (minutes <= 0) return 0
  if (minutes < 30) return 1
  if (minutes < 60) return 2
  if (minutes < 120) return 3
  return 4
}

function setPageTitle(title) {
  document.title = title
}

export default function App() {
  const [today] = useState(todayKey)
  const [theme, setTheme] = useState(() => localStorage.getItem('learnova-theme') === 'light' ? 'light' : 'dark')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('learnova-theme', theme)
  }, [theme])
  const [sessions, setSessions] = useLocalStorage('startstudy-sessions-' + today, EMPTY_SESSIONS)
  const sessionsRef = useRef(sessions)
  useEffect(() => { sessionsRef.current = sessions }, [sessions])
  const [tasks, setTasks] = useLocalStorage('startstudy-tasks', [])
  const [subjects, setSubjects] = useLocalStorage('startstudy-subject-library', [])
  const appliedTaskProgressRef = useRef(new Set())
  const [showCompleted, setShowCompleted] = useState(true)
  const [activeView, setActiveView] = useState('today')
  const [focusSessionId, setFocusSessionId] = useState(null)
  const [chartRange, setChartRange] = useState('7d')
  const [showLanding, setShowLanding] = useState(true)
  const [showLogin, setShowLogin] = useState(false)
  const [cloudUser, setCloudUser] = useState(null)
  const [passwordRecovery, setPasswordRecovery] = useState(false)
  const [cloudReady, setCloudReady] = useState(false)
  const [cloudStatus, setCloudStatus] = useState('local')
  const cloudLoadedUserRef = useRef(null)

  useEffect(() => {
    if (!supabase) {
      setCloudReady(true)
      return undefined
    }
    let active = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setCloudStatus('error')
      setCloudUser(data.session?.user ?? null)
      setCloudReady(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true)
        setShowLanding(false)
        setShowLogin(true)
      }
      setCloudUser(session?.user ?? null)
      if (!session?.user) {
        cloudLoadedUserRef.current = null
        setCloudStatus('local')
        setShowLanding(true)
        setShowLogin(false)
      }
      setCloudReady(true)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  // A restored OAuth session must bypass the public landing page and enter the workspace.
  useEffect(() => {
    if (cloudReady && cloudUser) {
      setShowLanding(false)
      if (!passwordRecovery) setShowLogin(false)
    }
  }, [cloudReady, cloudUser, passwordRecovery])

  useEffect(() => {
    if (!supabase || !cloudReady || !cloudUser) return undefined
    let cancelled = false
    cloudLoadedUserRef.current = null
    setCloudStatus('loading')
    async function loadWorkspace() {
      const { data, error } = await supabase
        .from('workspace_snapshots')
        .select('data')
        .eq('user_id', cloudUser.id)
        .maybeSingle()
      if (cancelled) return
      if (error) {
        setCloudStatus('error')
        return
      }
      const snapshot = data?.data
      const previousOwner = localStorage.getItem('learnova-cloud-owner')
      if (snapshot && typeof snapshot === 'object') {
        const sessionsByDate = snapshot.sessionsByDate || {}
        Object.entries(sessionsByDate).forEach(([date, value]) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Array.isArray(value)) {
            localStorage.setItem('startstudy-sessions-' + date, JSON.stringify(value))
          }
        })
        setSessions(Array.isArray(sessionsByDate[today]) ? sessionsByDate[today] : [])
        setTasks(Array.isArray(snapshot.tasks) ? snapshot.tasks : [])
        setSubjects(Array.isArray(snapshot.subjects) ? snapshot.subjects : [])
      } else if (previousOwner && previousOwner !== cloudUser.id) {
        Object.keys(localStorage).filter(key => key.startsWith('startstudy-sessions-')).forEach(key => localStorage.removeItem(key))
        setSessions([])
        setTasks([])
        setSubjects([])
      } else {
        setCloudStatus('saving')
      }
      localStorage.setItem('learnova-cloud-owner', cloudUser.id)
      cloudLoadedUserRef.current = cloudUser.id
      setCloudStatus('synced')
    }
    loadWorkspace()
    return () => { cancelled = true }
  }, [cloudUser, cloudReady, today, setSessions, setTasks, setSubjects])

  useEffect(() => {
    if (!supabase || !cloudReady || !cloudUser || cloudLoadedUserRef.current !== cloudUser.id) return undefined
    setCloudStatus('saving')
    const timer = window.setTimeout(async () => {
      const sessionsByDate = {}
      Object.keys(localStorage).filter(key => key.startsWith('startstudy-sessions-')).forEach(key => {
        try {
          const value = JSON.parse(localStorage.getItem(key) || '[]')
          if (Array.isArray(value)) sessionsByDate[key.slice('startstudy-sessions-'.length)] = value
        } catch { /* ignore malformed local data */ }
      })
      sessionsByDate[today] = sessions
      const { error } = await supabase.from('workspace_snapshots').upsert({
        user_id: cloudUser.id,
        data: { sessionsByDate, tasks, subjects },
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })
      setCloudStatus(error ? 'error' : 'synced')
    }, 900)
    return () => window.clearTimeout(timer)
  }, [cloudUser, cloudReady, sessions, tasks, subjects, today])

  const activeSessions = sessions.filter(s => s.status !== 'completed')
  const completedSessions = sessions.filter(s => s.status === 'completed')
  const runningSession = activeSessions.find(s => s.status === 'running')
  const queuedSessions = runningSession
    ? activeSessions.filter(s => s.id !== runningSession.id)
    : activeSessions
  const continueSession = runningSession || queuedSessions[0] || null

  const history = useMemo(
    () => summarizeStudyHistory({ days: 30, overrides: { [today]: sessions } }),
    [today, sessions]
  )


  useEffect(() => {
    setPageTitle(
      runningSession
        ? `${formatClock(runningSession.remaining)} · ${runningSession.subject} — Learnova`
        : DEFAULT_TITLE
    )
    return () => setPageTitle(DEFAULT_TITLE)
  }, [runningSession])

  const handleAdd = useCallback(({ subject, duration, subtasks, taskId }) => {
    const normalizedSubtasks = normalizeSubtasks(subtasks)
    const newSession = {
      id: uid(),
      subject,
      duration,
      remaining: duration * 60,
      endsAt: null,
      status: 'pending',
      createdAt: Date.now(),
      completedAt: null,
      ...(normalizedSubtasks.length > 0 ? { subtasks: normalizedSubtasks } : {}),
      ...(typeof taskId === 'string' ? { taskId } : {}),
    }
    setSessions(prev => [newSession, ...prev])
  }, [setSessions])


  const applyLinkedTaskProgress = useCallback((session, focusedMinutes) => {
    if (!session?.taskId || appliedTaskProgressRef.current.has(session.id)) return
    const credit = getTaskProgressCredit(session, focusedMinutes)
    if (credit.additionalMinutes <= 0) return
    appliedTaskProgressRef.current.add(session.id)
    setTasks(prev => normalizeTasks(prev).map(task => (
      task.id === session.taskId
        ? updateTaskProgress(task, credit.additionalMinutes)
        : task
    )))
    setSessions(prev => prev.map(item => (
      item.id === session.id
        ? { ...item, taskProgressAppliedMinutes: credit.totalCreditedMinutes }
        : item
    )))
  }, [setTasks, setSessions])

  const handleTick = useCallback((id) => {
    const now = Date.now()
    const target = sessionsRef.current.find(session => session.id === id && session.status === 'running')
    if (target && computeRemaining(target, now) <= 0) applyLinkedTaskProgress(target, target.duration)
    setSessions(prev => {
      let changed = false
      const next = prev.map(s => {
        if (s.id !== id || s.status !== 'running') return s
        const remaining = computeRemaining(s, now)
        if (remaining <= 0) {
          changed = true
          return completeSession(s, now)
        }
        if (remaining === s.remaining) return s
        changed = true
        return { ...s, remaining }
      })
      return changed ? next : prev
    })
  }, [setSessions, applyLinkedTaskProgress])

  const runningId = runningSession?.id ?? null

  useEffect(() => {
    if (!runningId) return undefined
    const interval = setInterval(() => {
      handleTick(runningId)
    }, 500)
    function handleVisibilityChange() {
      if (!document.hidden) handleTick(runningId)
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [runningId, handleTick])

  const handleToggleTimer = useCallback((id) => {
    const now = Date.now()
    setSessions(prev => {
      const target = prev.find(s => s.id === id)
      const willStart = target && (target.status === 'pending' || target.status === 'paused') && (target.remaining ?? 0) > 0

      return prev.map(s => {
        if (s.id === id) {
          if (s.status === 'running') {
            const remaining = computeRemaining(s, now)
            return remaining <= 0
              ? completeSession(s, now)
              : { ...s, status: 'paused', remaining, endsAt: null }
          }
          if (s.status === 'pending' || s.status === 'paused') {
            const remaining = Math.max(0, s.remaining ?? 0)
            return remaining <= 0
              ? completeSession(s, now)
              : { ...s, status: 'running', endsAt: now + remaining * 1000 }
          }
          return s
        }

        // Auto-pause any other running session when starting/resuming a new one
        if (willStart && s.status === 'running') {
          const remaining = computeRemaining(s, now)
          return remaining <= 0
            ? completeSession(s, now)
            : { ...s, status: 'paused', remaining, endsAt: null }
        }

        return s
      })
    })
  }, [setSessions])

  const handleComplete = useCallback((id) => {
    const now = Date.now()
    const target = sessions.find(session => session.id === id)
    const remaining = target
      ? (target.status === 'running' ? computeRemaining(target, now) : (target.remaining ?? target.duration * 60))
      : 0
    const focusedSeconds = target ? Math.max(0, target.duration * 60 - remaining) : 0
    if (target) applyLinkedTaskProgress(target, focusedSeconds / 60)
    setSessions(prev => prev.map(s => (s.id === id ? completeSession(s, now, focusedSeconds) : s)))
  }, [sessions, setSessions, applyLinkedTaskProgress])

  const handleReset = useCallback((id) => {
    appliedTaskProgressRef.current.delete(id)
    setSessions(prev => prev.map(s => (
      s.id === id ? resetSessionForAnotherRun(s) : s
    )))
  }, [setSessions])

  const handleDelete = useCallback((id) => {
    setSessions(prev => prev.filter(s => s.id !== id))
  }, [setSessions])

  const handleToggleSubtask = useCallback((sessionId, subtaskId) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId || !Array.isArray(s.subtasks)) return s
      return {
        ...s,
        subtasks: s.subtasks.map(t => (t.id === subtaskId ? { ...t, done: !t.done } : t)),
      }
    }))
  }, [setSessions])

  const handleUpdateSubtasks = useCallback((sessionId, subtasks) => {
    const normalized = normalizeSubtasks(subtasks)
    setSessions(prev => prev.map(s => (
      s.id === sessionId ? { ...s, subtasks: normalized } : s
    )))
  }, [setSessions])

  const totalMins = totalMinutes(sessions)
  const doneCount = completedSessions.length
  const activeCount = activeSessions.length
  const progress = Math.min(100, Math.round((totalMins / DAILY_GOAL_MINUTES) * 100))
  const remainingGoalMins = Math.max(0, DAILY_GOAL_MINUTES - totalMins)

  const chartDays = useMemo(
    () => history.dailyActivity.slice(chartRange === '7d' ? -7 : -30),
    [history.dailyActivity, chartRange]
  )
  const chartMaxMinutes = useMemo(
    () => Math.max(1, ...chartDays.map(d => d.focusedMinutes)),
    [chartDays]
  )
  const chartTotalMinutes = useMemo(
    () => chartDays.reduce((sum, d) => sum + d.focusedMinutes, 0),
    [chartDays]
  )
  const topSubjects = useMemo(() => history.topSubjects.slice(0, 5), [history.topSubjects])
  const topSubjectMax = useMemo(
    () => Math.max(1, ...topSubjects.map(s => s.focusedMinutes)),
    [topSubjects]
  )

  const ringRadius = 23
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference - (progress / 100) * ringCircumference

  const continueTotalSeconds = (continueSession?.duration || 25) * 60
  const continueElapsed = Math.max(0, continueTotalSeconds - (continueSession?.remaining ?? continueTotalSeconds))
  const continuePct = continueSession
    ? Math.min(100, Math.max(0, Math.round((continueElapsed / continueTotalSeconds) * 100)))
    : 0
  const continueSubtasks = Array.isArray(continueSession?.subtasks) ? continueSession.subtasks : []

  const viewLabel =
    NAV_ITEMS.find(item => item.id === activeView)?.label || 'Home'

  const focusedSession = focusSessionId === 'auto'
    ? continueSession
    : focusSessionId
      ? sessions.find(s => s.id === focusSessionId) || continueSession
      : null

  function openFocusMode(sessionId = 'auto') {
    setFocusSessionId(sessionId)
  }

  function jumpToPlanner() {
    setActiveView('today')
    setTimeout(() => {
      document.getElementById('plan-session')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      document.getElementById('subject')?.focus()
    }, 80)
  }

  return (
    <>
      {showLanding ? (
        <LandingPage onEnterWorkspace={() => { setShowLanding(false); setShowLogin(!cloudUser) }} />
      ) : passwordRecovery ? (
        <LoginPage
          recovery
          onBack={() => { setPasswordRecovery(false); setShowLogin(false); setShowLanding(true) }}
          onPasswordUpdated={() => { setPasswordRecovery(false); setShowLogin(false) }}
        />
      ) : cloudUser ? (
    <MotionConfig reducedMotion="user">
      <div className="desk-app">
        <aside className="sidebar">
          <a
            className="brand-lockup"
            href="#today"
            aria-label="Learnova home"
            onClick={(e) => {
              e.preventDefault()
              setActiveView('today')
            }}
          >
            <span className="brand-mark"><LogoIcon size={22} /></span>
            <strong>Learnova</strong>
          </a>

          <nav className="side-nav" aria-label="Main navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon, href }) => (
              <a
                key={id}
                className={`side-link ${activeView === id ? 'active' : ''}`}
                href={href}
                aria-current={activeView === id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  setActiveView(id)
                }}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="sidebar-focus-cta"
            onClick={() => openFocusMode('auto')}
          >
            <Timer size={16} aria-hidden="true" />
            <span>Start focus</span>
          </button>
        </aside>

        <main className="main-panel" id="today">
          <header className="topbar">
            <div className="breadcrumb">
              Workspace <span>/</span> <strong>{viewLabel}</strong>
            </div>

            <div className="topbar-right">
              {runningSession && (
                <button
                  type="button"
                  className="topbar-live-pill"
                  onClick={() => openFocusMode(runningSession.id)}
                  title="Open active session in Focus Mode"
                >
                  <span className="live-dot" aria-hidden="true" />
                  <span className="topbar-live-subject">{runningSession.subject}</span>
                  <span className="topbar-live-clock tabular">{formatClock(runningSession.remaining)}</span>
                </button>
              )}

              <button
                type="button"
                className="theme-toggle"
                onClick={() => setTheme(current => current === 'dark' ? 'light' : 'dark')}
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
                <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
              </button>
              <div className="topbar-date">
                <CalendarIcon size={15} />
                <span>{formatDate(today)}</span>
              </div>
              <AccountPanel user={cloudUser} status={cloudStatus} enabled={Boolean(supabase)} />
            </div>
          </header>

          <div className="page-content">
            <AnimatePresence mode="wait">
              {activeView === 'today' && (
                <motion.div
                  key="today"
                  className="editorial-home"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  {/* Editorial Masthead + Un-boxed Daily Progress Horizon */}
                  <header className="editorial-masthead">
                    <div className="masthead-copy">
                      <p className="masthead-kicker">
                        <span>{formatDate(today)}</span>
                        {history.currentStreak > 0 && (
                          <>
                            <span className="kicker-sep" aria-hidden="true">·</span>
                            <span className="masthead-streak">
                              <Flame size={12} aria-hidden="true" />
                              {history.currentStreak}d streak
                            </span>
                          </>
                        )}
                      </p>
                      <h1 className="masthead-title">
                        {continueSession ? 'Continue your focus.' : 'What will you master today?'}
                      </h1>
                    </div>

                    <div className="horizon-meter" aria-label="Daily focus progress">
                      <div className="horizon-ring-wrap" aria-hidden="true">
                        <svg viewBox="0 0 56 56" className="horizon-ring-svg">
                          <circle
                            cx="28"
                            cy="28"
                            r={ringRadius}
                            fill="none"
                            stroke="rgba(230, 233, 239, 0.08)"
                            strokeWidth="3.5"
                          />
                          <circle
                            cx="28"
                            cy="28"
                            r={ringRadius}
                            fill="none"
                            stroke="var(--focus-cyan)"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringOffset}
                            transform="rotate(-90 28 28)"
                          />
                        </svg>
                        <span className="horizon-ring-pct tabular">{progress}%</span>
                      </div>
                      <div className="horizon-meta">
                        <strong className="tabular">
                          {formatMinutesShort(totalMins)} <small>/ 2h goal</small>
                        </strong>
                        <span className="tabular">
                          {doneCount} {doneCount === 1 ? 'block' : 'blocks'} completed
                          {remainingGoalMins > 0 ? ` · ${formatMinutesShort(remainingGoalMins)} left` : ' · Goal reached'}
                        </span>
                      </div>
                    </div>
                  </header>

                  {/* Dominant Hero Stage: What to Learn Next */}
                  <section
                    className={`focus-stage ${continueSession?.status === 'running' ? 'is-running' : ''}`}
                    aria-label="Next learning action"
                  >
                    {continueSession ? (
                      <>
                        <div className="focus-stage-main">
                          <div className="focus-stage-info">
                            <div className="focus-stage-eyebrow">
                              <span
                                className={`focus-stage-dot ${continueSession.status === 'running' ? 'is-live' : ''}`}
                                aria-hidden="true"
                              />
                              <span>
                                {continueSession.status === 'running'
                                  ? 'Focusing now'
                                  : continueSession.status === 'paused'
                                    ? 'Paused · Ready to resume'
                                    : 'Up next · Ready'}
                              </span>
                              <span className="kicker-sep" aria-hidden="true">·</span>
                              <span className="tabular">{continueSession.duration} min</span>
                            </div>

                            <h2 className="focus-stage-subject" title={continueSession.subject}>
                              {continueSession.subject}
                            </h2>

                            {continueSubtasks.length > 0 && (
                              <ul className="focus-stage-subtasks" aria-label="Session steps">
                                {continueSubtasks.slice(0, 4).map(task => (
                                  <li key={task.id} className={`subtask-item ${task.done ? 'done' : ''}`}>
                                    <label className="subtask-label">
                                      <input
                                        type="checkbox"
                                        checked={Boolean(task.done)}
                                        onChange={() => handleToggleSubtask(continueSession.id, task.id)}
                                      />
                                      <span>{task.text}</span>
                                    </label>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="focus-stage-controls-col">
                            <div className="focus-stage-timer tabular" aria-live="off">
                              {formatClock(continueSession.remaining)}
                            </div>
                            <div className="focus-stage-actions">
                              <button
                                type="button"
                                className={`btn ${continueSession.status === 'running' ? 'btn-pause' : 'btn-primary'}`}
                                onClick={() => handleToggleTimer(continueSession.id)}
                              >
                                {continueSession.status === 'running' ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                                <span>
                                  {continueSession.status === 'running'
                                    ? 'Pause'
                                    : continueSession.status === 'paused'
                                      ? 'Resume'
                                      : 'Start focus'}
                                </span>
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => openFocusMode(continueSession.id)}
                              >
                                <Timer size={14} aria-hidden="true" />
                                <span>Fullscreen</span>
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-icon-only"
                                onClick={() => handleComplete(continueSession.id)}
                                title="Mark session as complete"
                                aria-label="Mark session as complete"
                              >
                                <Check size={15} aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="focus-stage-track" aria-hidden="true">
                          <div className="focus-stage-fill" style={{ width: `${continuePct}%` }} />
                        </div>
                      </>
                    ) : (
                      <div className="focus-stage-empty">
                        <div className="focus-stage-info">
                          <div className="focus-stage-eyebrow">
                            <span className="focus-stage-dot" aria-hidden="true" />
                            <span>Ready when you are</span>
                          </div>
                          <h2 className="focus-stage-subject">
                            Choose one topic and start a 25-minute block.
                          </h2>
                          <p className="focus-stage-empty-sub">
                            Your queue is clear. Plan a focused session on the right to get started.
                          </p>
                        </div>
                        <div className="focus-stage-actions">
                          <button type="button" className="btn btn-primary" onClick={jumpToPlanner}>
                            <Plus size={15} aria-hidden="true" />
                            <span>Plan a session</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Editorial Split Workspace: Hairline-separated Stream + Planner Rail */}
                  <div className="editorial-workspace">
                    <div className="editorial-stream">
                      {/* Study Queue */}
                      <section className="stream-section" id="sessions" aria-label="Study sessions">
                        <div className="stream-head">
                          <h2>
                            {runningSession ? 'Up next' : "Today's queue"}
                            <span className="stream-count tabular">{queuedSessions.length}</span>
                          </h2>
                          <span className="stream-meta">
                            {activeCount > 0 ? `${activeCount} active` : 'Clear'}
                          </span>
                        </div>

                        {queuedSessions.length === 0 ? (
                          <p className="stream-empty-line">
                            {runningSession
                              ? 'No additional sessions queued after this block.'
                              : 'No sessions queued yet. Add one from the planner.'}
                          </p>
                        ) : (
                          <div className="sessions-list">
                            {queuedSessions.map(session => (
                              <SessionCard
                                key={session.id}
                                session={session}
                                onToggleTimer={handleToggleTimer}
                                onReset={handleReset}
                                onComplete={handleComplete}
                                onDelete={handleDelete}
                                onToggleSubtask={handleToggleSubtask}
                                onUpdateSubtasks={handleUpdateSubtasks}
                                onEnterFocus={openFocusMode}
                              />
                            ))}
                          </div>
                        )}
                      </section>

                      {completedSessions.length > 0 && (
                        <section className="completed-section">
                          <button
                            type="button"
                            className="completed-accordion-btn"
                            onClick={() => setShowCompleted(v => !v)}
                            aria-expanded={showCompleted}
                          >
                            <div className="accordion-left">
                              <CheckCircleIcon size={16} className="accordion-icon" />
                              <span className="accordion-title">Completed today</span>
                              <span className="completed-count-pill tabular">{doneCount}</span>
                            </div>
                            <div className="accordion-right">
                              <span className="accordion-subtext tabular">{totalMins} min focused</span>
                              <span className={`accordion-chevron ${showCompleted ? 'chevron-open' : ''}`}>
                                <ChevronDownIcon size={15} />
                              </span>
                            </div>
                          </button>
                          {showCompleted && (
                            <div className="sessions-list completed-list">
                              {completedSessions.map(session => (
                                <SessionCard
                                  key={session.id}
                                  session={session}
                                  onToggleTimer={handleToggleTimer}
                                  onReset={handleReset}
                                  onComplete={handleComplete}
                                  onDelete={handleDelete}
                                  onToggleSubtask={handleToggleSubtask}
                                />
                              ))}
                            </div>
                          )}
                        </section>
                      )}

                      {/* Weekly Learning Activity & Consistency (Hairline-separated, attractive at 0m) */}
                      <section className="stream-section rhythm-section" aria-label="Learning rhythm and progress">
                        <div className="stream-head">
                          <div>
                            <h2>Learning rhythm</h2>
                            <p className="stream-sub tabular">
                              {formatMinutesShort(chartTotalMinutes)} in the last {chartRange === '7d' ? '7 days' : '30 days'} · {history.activeDays}/30 active days
                            </p>
                          </div>
                          <div className="mode-switch" role="tablist" aria-label="Chart range">
                            <button
                              type="button"
                              role="tab"
                              aria-selected={chartRange === '7d'}
                              className={`mode-switch-btn ${chartRange === '7d' ? 'active' : ''}`}
                              onClick={() => setChartRange('7d')}
                            >
                              7d
                            </button>
                            <button
                              type="button"
                              role="tab"
                              aria-selected={chartRange === '30d'}
                              className={`mode-switch-btn ${chartRange === '30d' ? 'active' : ''}`}
                              onClick={() => setChartRange('30d')}
                            >
                              30d
                            </button>
                          </div>
                        </div>

                        <div
                          className={`rhythm-chart ${chartRange === '7d' ? 'is-7d' : 'is-30d'}`}
                          role="img"
                          aria-label={`${chartRange} daily focus minutes chart`}
                        >
                          {chartDays.map(day => {
                            const pct = day.focusedMinutes > 0
                              ? Math.max(10, Math.round((day.focusedMinutes / chartMaxMinutes) * 100))
                              : 0
                            const shortLabel = chartRange === '7d'
                              ? new Date(day.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' })
                              : null
                            return (
                              <div
                                key={day.date}
                                className="rhythm-col"
                                title={`${day.date}: ${day.focusedMinutes} min (${day.completedSessions} completed)`}
                              >
                                <div className="rhythm-track">
                                  {pct > 0 ? (
                                    <div className="rhythm-bar" style={{ height: `${pct}%` }} />
                                  ) : (
                                    <span className="rhythm-zero-dot" aria-hidden="true" />
                                  )}
                                </div>
                                {shortLabel && <span className="rhythm-day">{shortLabel}</span>}
                              </div>
                            )
                          })}
                        </div>

                        <div className="rhythm-subgrid">
                          <div className="rhythm-block">
                            <div className="rhythm-block-head">
                              <span>30-day consistency</span>
                              <span className="tabular">{history.currentStreak}d streak</span>
                            </div>
                            <div className="heatmap-strip" role="img" aria-label="30-day study consistency heatmap">
                              {history.dailyActivity.map(day => (
                                <div
                                  key={day.date}
                                  className={`heatmap-cell level-${heatLevel(day.focusedMinutes)}`}
                                  title={`${day.date}: ${day.focusedMinutes} min (${day.completedSessions} completed)`}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="rhythm-block">
                            <div className="rhythm-block-head">
                              <span>Time by subject</span>
                              <span>30d</span>
                            </div>
                            {topSubjects.length === 0 ? (
                              <p className="stream-empty-line">
                                Subject breakdown appears as you complete blocks.
                              </p>
                            ) : (
                              <ul className="rhythm-subjects">
                                {topSubjects.map(item => {
                                  const pct = Math.max(8, Math.round((item.focusedMinutes / topSubjectMax) * 100))
                                  return (
                                    <li key={item.subject} className="rhythm-subject-row">
                                      <div className="rhythm-subject-head">
                                        <span className="rhythm-subject-name">{item.subject}</span>
                                        <span className="rhythm-subject-mins tabular">
                                          {formatMinutesShort(item.focusedMinutes)}
                                        </span>
                                      </div>
                                      <div className="rhythm-subject-track">
                                        <div className="rhythm-subject-fill" style={{ width: `${pct}%` }} />
                                      </div>
                                    </li>
                                  )
                                })}
                              </ul>
                            )}
                          </div>
                        </div>
                      </section>
                    </div>

                    <aside className="editorial-rail" id="plan-session">
                      <AddSessionForm onAdd={handleAdd} />
                    </aside>
                  </div>
                </motion.div>
              )}

              {activeView === 'sessions' && (
                <motion.div
                  key="sessions"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <SessionsView
                    sessions={sessions}
                    activeSessions={activeSessions}
                    completedSessions={completedSessions}
                    onTick={handleTick}
                    onToggleTimer={handleToggleTimer}
                    onReset={handleReset}
                    onComplete={handleComplete}
                    onDelete={handleDelete}
                    onToggleSubtask={handleToggleSubtask}
                    onUpdateSubtasks={handleUpdateSubtasks}
                    onEnterFocus={openFocusMode}
                    onPlanClick={jumpToPlanner}
                  />
                </motion.div>
              )}


              {activeView === 'planner' && (
                <motion.div
                  key="planner"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <PlannerView
                    tasks={normalizeTasks(tasks)}
                    subjects={subjects}
                    onTasksChange={setTasks}
                    onAddSession={handleAdd}
                  />
                </motion.div>
              )}

              {activeView === 'progress' && (
                <motion.div
                  key="progress"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <ProgressView
                    sessions={sessions}
                    today={today}
                    subjects={subjects}
                    onAddRecommended={(rec) => {
                      handleAdd(rec)
                      setActiveView('today')
                    }}
                  />
                </motion.div>
              )}


              {activeView === 'library' && (
                <motion.div
                  key="library"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <LibraryView subjects={subjects} onChange={setSubjects} />
                </motion.div>
              )}

              {activeView === 'practice' && (
                <motion.div
                  key="practice"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                >
                  <PracticeView subjects={subjects} onSubjectsChange={setSubjects} onNavigate={setActiveView} />
                </motion.div>
              )}

            </AnimatePresence>

            <footer className="desk-footer">
              <div>LERNOVA <span>·</span> MASTERY THROUGH CONSISTENT FOCUS</div>
              <p className="guest-storage-note">
                {cloudUser ? 'Signed in · Your workspace syncs to your account.' : 'Guest mode · Study data is stored locally in this browser and does not sync across devices.'}
              </p>
            </footer>
          </div>
        </main>

        <nav className="mobile-tab-bar" aria-label="Mobile navigation">
          {[NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[3], NAV_ITEMS[4]].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`mobile-tab ${activeView === id ? 'active' : ''}`}
              onClick={() => setActiveView(id)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <button
            type="button"
            className="mobile-tab"
            onClick={() => openFocusMode('auto')}
          >
            <Timer size={17} aria-hidden="true" />
            <span>Focus</span>
          </button>
          {[NAV_ITEMS[5]].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`mobile-tab ${activeView === id ? 'active' : ''}`}
              onClick={() => setActiveView(id)}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <AnimatePresence>
          {focusSessionId !== null && (
            <FocusModeOverlay
              session={focusedSession}
              onClose={() => setFocusSessionId(null)}
              onToggleTimer={handleToggleTimer}
              onReset={handleReset}
              onComplete={handleComplete}
              onToggleSubtask={handleToggleSubtask}
              onPlanSession={jumpToPlanner}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
      ) : showLogin ? (
        <LoginPage onBack={() => { setShowLogin(false); setShowLanding(true) }} />
      ) : (
        <LandingPage onEnterWorkspace={() => { setShowLanding(false); setShowLogin(!cloudUser) }} />
      )}
    </>
  )
}
