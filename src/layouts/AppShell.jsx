import { Link, NavLink, Outlet } from 'react-router'
import { LogoIcon } from '../Icons'
import { FOCUS_ITEM, NAV_ITEMS } from './navItems'

function sideLinkClass({ isActive }) {
  return [
    'flex items-center gap-3 rounded-lg no-underline px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-surface text-foreground' : 'text-muted-foreground hover:bg-surface/60 hover:text-foreground',
  ].join(' ')
}

function tabClass({ isActive }) {
  return [
    'flex flex-1 flex-col items-center gap-1 no-underline py-2 text-xs font-medium transition-colors',
    isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
  ].join(' ')
}

function Sidebar() {
  const FocusIcon = FOCUS_ITEM.icon
  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-6 border-r border-border bg-background px-3 py-5 md:flex">
      <Link to="/" className="flex items-center gap-2 px-3 text-foreground no-underline" aria-label="StartStudy home">
        <span className="text-primary"><LogoIcon size={22} /></span>
        <span className="text-base font-semibold tracking-tight">StartStudy</span>
      </Link>

      <nav aria-label="Main navigation" className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={sideLinkClass}>
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <Link
        to={FOCUS_ITEM.to}
        className="mt-auto flex items-center no-underline justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <FocusIcon size={16} aria-hidden="true" />
        Start focus
      </Link>
    </aside>
  )
}

function MobileTabBar() {
  const items = [NAV_ITEMS[0], NAV_ITEMS[1], FOCUS_ITEM, ...NAV_ITEMS.slice(2)]
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={tabClass}>
          <Icon size={20} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function AppShell() {
  return (
    <div className="flex min-h-dvh w-full bg-background font-sans text-foreground">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        <Outlet />
      </div>
      <MobileTabBar />
    </div>
  )
}
