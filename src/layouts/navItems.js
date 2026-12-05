import { BookOpenText, House, PenLine, Sparkles, Target, Timer } from 'lucide-react'

export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/learning', label: 'Learning', icon: BookOpenText },
  { to: '/practice', label: 'Practice', icon: PenLine },
  { to: '/mastery', label: 'Mastery', icon: Target },
  { to: '/coach', label: 'Coach', icon: Sparkles },
]

export const FOCUS_ITEM = { to: '/focus', label: 'Focus', icon: Timer }
