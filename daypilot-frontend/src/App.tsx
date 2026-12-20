import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { Toaster } from '@/components/ui/toaster'
import AppLayout from '@/components/layout/AppLayout'

// Pages
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import Tasks from '@/pages/Tasks'
import Habits from '@/pages/Habits'
import Calendar from '@/pages/Calendar'
import Reminders from '@/pages/Reminders'
import Analytics from '@/pages/Analytics'
import Settings from '@/pages/Settings'
import EmailAccounts from '@/pages/EmailAccounts'
import Notes from '@/pages/Notes'
import Today from '@/pages/Today'
import Documents from '@/pages/Documents'
import Vehicles from '@/pages/Vehicles'
import Journal from '@/pages/Journal'
import Focus from '@/pages/Focus'
import Shopping from '@/pages/Shopping'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="habits" element={<Habits />} />
            <Route path="calendar" element={<Calendar />} />
            <Route path="reminders" element={<Reminders />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="email" element={<EmailAccounts />} />
            <Route path="notes" element={<Notes />} />
            <Route path="today" element={<Today />} />
            <Route path="documents" element={<Documents />} />
            <Route path="settings" element={<Settings />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="journal" element={<Journal />} />
            <Route path="focus" element={<Focus />} />
            <Route path="shopping" element={<Shopping />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </AuthProvider>
    </ThemeProvider>
  )
}
