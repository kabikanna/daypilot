import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'
import QuickCapture from '@/components/QuickCapture'
import PomodoroTimer from '@/components/PomodoroTimer'

export default function AppLayout() {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <aside className="hidden lg:flex">
        <Sidebar />
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="min-h-full">
          <Outlet />
        </div>
      </main>

      <MobileNav />
      <QuickCapture />
      <PomodoroTimer />
    </div>
  )
}
