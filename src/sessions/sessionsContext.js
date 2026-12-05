import { createContext, useContext } from 'react'

export const SessionsContext = createContext(null)

export function useSessions() {
  const value = useContext(SessionsContext)
  if (!value) throw new Error('useSessions must be used inside <SessionsProvider>')
  return value
}
