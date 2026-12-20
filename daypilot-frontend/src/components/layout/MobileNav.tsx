import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Sun, CheckSquare, Repeat2, FolderOpen, Grid3X3, X,
         StickyNote, CalendarDays, Bell, BarChart3, Mail, Settings, Bike, BookOpen, Timer, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'

const primaryNav = [
  { to: '/today',     icon: Sun,         label: 'Today' },
  { to: '/tasks',     icon: CheckSquare, label: 'Tasks' },
  { to: '/habits',    icon: Repeat2,     label: 'Habits' },
  { to: '/documents', icon: FolderOpen,  label: 'Docs' },
]

const moreNav = [
  { to: '/notes',     icon: StickyNote,    label: 'Notes' },
  { to: '/calendar',  icon: CalendarDays,  label: 'Calendar' },
  { to: '/reminders', icon: Bell,          label: 'Reminders' },
  { to: '/focus',     icon: Timer,         label: 'Focus' },
  { to: '/shopping',  icon: ShoppingCart,  label: 'Shopping' },
  { to: '/analytics', icon: BarChart3,     label: 'Analytics' },
  { to: '/email',     icon: Mail,          label: 'Email' },
  { to: '/vehicles',  icon: Bike,          label: 'Vehicles' },
  { to: '/journal',   icon: BookOpen,      label: 'Journal' },
  { to: '/settings',  icon: Settings,      label: 'Settings' },
]

export default function MobileNav() {
  const [showMore, setShowMore] = useState(false)
  const location = useLocation()
  const isMoreActive = moreNav.some(n => location.pathname.startsWith(n.to))

  return (
    <>
      {/* More drawer */}
      {showMore && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowMore(false)} />
          <div className="relative bg-background rounded-t-3xl pt-3 pb-8 px-4 shadow-2xl">
            <div className="w-10 h-1 bg-muted rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4 px-1">
              <span className="font-semibold text-sm">More</span>
              <button onClick={() => setShowMore(false)} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {moreNav.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} onClick={() => setShowMore(false)}
                  className={({ isActive }) => cn(
                    'flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-colors',
                    isActive ? 'bg-primary/10 text-primary' : 'bg-muted/50 text-muted-foreground'
                  )}>
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-medium">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom nav bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border safe-area-pb">
        <div className="flex h-16">
          {primaryNav.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => cn(
                'flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}>
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />}
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{label}</span>
                </>
              )}
            </NavLink>
          ))}

          {/* More button */}
          <button onClick={() => setShowMore(true)}
            className={cn(
              'flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative',
              isMoreActive ? 'text-primary' : 'text-muted-foreground'
            )}>
            {isMoreActive && <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />}
            <Grid3X3 className="w-5 h-5" />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>
    </>
  )
}
