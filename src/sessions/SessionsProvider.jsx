import { useCallback, useEffect, useMemo } from 'react'
import { useLocalStorage } from '../useLocalStorage'
import { SessionsContext } from './sessionsContext'
import { todayKey } from './todayKey'

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function tickSession(s) {
  if (s.status !== 'running') return s
  const remaining = s.remaining - 1
  return remaining <= 0 ? { ...s, remaining: 0, status: 'completed', completedAt: Date.now() } : { ...s, remaining }
}

export function SessionsProvider({ children }) {
  const today = todayKey()
  const [sessions, setSessions] = useLocalStorage('startstudy-sessions-' + today, [])

  // One shared ticker so running timers keep counting on every route, not only while Home is mounted.
  const hasRunning = sessions.some(s => s.status === 'running')
  useEffect(() => {
    if (!hasRunning) return
    const id = setInterval(() => setSessions(prev => prev.map(tickSession)), 1000)
    return () => clearInterval(id)
  }, [hasRunning, setSessions])

  const addSession = useCallback(({ subject, duration }) => {
    const newSession = { id: uid(), subject, duration, remaining: duration * 60, status: 'pending', createdAt: Date.now(), completedAt: null }
    setSessions(prev => [newSession, ...prev])
  }, [setSessions])

  const toggleTimer = useCallback((id) => {
    setSessions(prev => prev.map(s => {
      if (s.id !== id) return s
      if (s.status === 'running') return { ...s, status: 'paused' }
      if (s.status === 'pending' || s.status === 'paused') return { ...s, status: 'running' }
      return s
    }))
  }, [setSessions])

  const completeSession = useCallback((id) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, status: 'completed', completedAt: Date.now() } : s))
  }, [setSessions])

  const deleteSession = useCallback((id) => {
    setSessions(prev => prev.filter(s => s.id !== id))
  }, [setSessions])

  const value = useMemo(
    () => ({ today, sessions, addSession, toggleTimer, completeSession, deleteSession }),
    [today, sessions, addSession, toggleTimer, completeSession, deleteSession],
  )

  return <SessionsContext.Provider value={value}>{children}</SessionsContext.Provider>
}
