import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, CheckSquare, Repeat2, CalendarDays,
  Bell, BarChart3, Mail, Settings, Zap, StickyNote, Sun, Moon, FolderOpen, BookOpen, Bike
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'

const navItems = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/today',      icon: Sun,             label: 'Today' },
  { to: '/tasks',      icon: CheckSquare,     label: 'Tasks' },
  { to: '/habits',     icon: Repeat2,         label: 'Habits' },
  { to: '/notes',      icon: StickyNote,      label: 'Notes' },
  { to: '/calendar',   icon: CalendarDays,    label: 'Calendar' },
  { to: '/reminders',  icon: Bell,            label: 'Reminders' },
  { to: '/analytics',  icon: BarChart3,       label: 'Analytics' },
  { to: '/email',      icon: Mail,            label: 'Email' },
  { to: '/documents',  icon: FolderOpen,      label: 'Documents' },
  { to: '/vehicles',   icon: Bike,            label: 'Vehicles' },
  { to: '/journal',    icon: BookOpen,        label: 'Journal' },
]

export default function Sidebar() {
  const { user, signOut } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <div className="w-64 h-full border-r border-border bg-card flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight">DayPilot</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
              isActive
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            {({ isActive }) => (
              <>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg -z-10"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom: settings + user */}
      <div className="p-4 border-t border-border space-y-1">
        <NavLink
          to="/settings"
          className={({ isActive }) => cn(
            'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all',
            isActive
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )}
        >
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </NavLink>

        <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary">
            {user?.email?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate">{user?.email}</p>
          </div>
          <button
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors p-1 rounded"
            title="Toggle theme"
          >
            {resolvedTheme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={signOut}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Out
          </button>
        </div>
      </div>
    </div>
  )
}
