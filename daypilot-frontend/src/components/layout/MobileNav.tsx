import { NavLink } from 'react-router-dom'
import { Sun, CheckSquare, Repeat2, StickyNote, CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/today',    icon: Sun,         label: 'Today' },
  { to: '/tasks',    icon: CheckSquare, label: 'Tasks' },
  { to: '/habits',   icon: Repeat2,     label: 'Habits' },
  { to: '/notes',    icon: StickyNote,  label: 'Notes' },
  { to: '/calendar', icon: CalendarDays, label: 'Calendar' },
]

export default function MobileNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-card border-t border-border z-50">
      <div className="flex h-full">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn(
              'flex-1 flex flex-col items-center justify-center gap-1 text-xs transition-colors',
              isActive ? 'text-primary' : 'text-muted-foreground'
            )}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
