// useLocalStorage.js
// A simple hook that syncs state with localStorage.
// On load, any session that was "running" is reset to "paused" so the
// timer does not silently drain while the tab was closed.
import { useState, useEffect, useRef } from 'react'

function readStoredValue(key, initialValue) {
  try {
    const item = localStorage.getItem(key)
    if (!item) return initialValue
    const parsed = JSON.parse(item)
    // Freeze any running timers on cold load / page refresh
    if (Array.isArray(parsed)) {
      return parsed.map(s =>
        s.status === 'running' ? { ...s, status: 'paused', endsAt: null } : s
      )
    }
    return parsed
  } catch {
    return initialValue
  }
}

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => readStoredValue(key, initialValue))
  const prevKeyRef = useRef(key)

  useEffect(() => {
    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key
      setStoredValue(readStoredValue(key, initialValue))
      return
    }
    try {
      localStorage.setItem(key, JSON.stringify(storedValue))
    } catch {
      // ignore write errors
    }
  }, [key, storedValue, initialValue])

  return [storedValue, setStoredValue]
}
