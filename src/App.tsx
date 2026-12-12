import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { RequireAuth } from './auth/RequireAuth'
import { AppLayout, type NavItem } from './components/layout'
import BuildPage from './pages/BuildPage'
import HoursPage from './pages/HoursPage'
import LoginPage from './pages/LoginPage'
import MyWeekPage from './pages/MyWeekPage'
import ReferencePage from './pages/ReferencePage'
import UsersPage from './pages/UsersPage'
import ViewPage from './pages/ViewPage'

const NAV: NavItem[] = [
  { to: '/', label: 'Ma semaine', end: true },
  { to: '/view', label: 'Consulter' },
  { to: '/hours', label: 'Volumes horaires' },
]

const ADMIN_NAV: NavItem[] = [
  { to: '/build', label: 'Construction' },
  { to: '/admin', label: 'Référentiel' },
  { to: '/users', label: 'Utilisateurs' },
]

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const isAdmin = user.role === 'ADMIN'
  return (
    <AppLayout brand="Emploi du temps" nav={isAdmin ? [...NAV, ...ADMIN_NAV] : NAV} userName={user.displayName} isAdmin={isAdmin} onLogout={logout}>
      {children}
    </AppLayout>
  )
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<RequireAuth><MyWeekPage /></RequireAuth>} />
        <Route path="/view" element={<RequireAuth><ViewPage /></RequireAuth>} />
        <Route path="/hours" element={<RequireAuth><HoursPage /></RequireAuth>} />
        <Route path="/build" element={<RequireAuth admin><BuildPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><ReferencePage /></RequireAuth>} />
        <Route path="/users" element={<RequireAuth admin><UsersPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
