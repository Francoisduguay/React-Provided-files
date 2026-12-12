import { createContext, useContext, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router'
import { Badge, Button } from './components/ui'
import { mockApi, type UserDto } from './mocks/api'
import BuildPage from './pages/BuildPage'
import HoursPage from './pages/HoursPage'
import LoginPage from './pages/LoginPage'
import MyWeekPage from './pages/MyWeekPage'
import ReferencePage from './pages/ReferencePage'
import ViewPage from './pages/ViewPage'

// Utilisateur connecté : gardé en mémoire (état React), jamais dans localStorage.
interface AuthContextValue {
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}

function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Emploi du temps</div>
        <nav className="app-header__nav">
          <NavLink to="/" end>Ma semaine</NavLink>
          <NavLink to="/view">Consulter</NavLink>
          <NavLink to="/hours">Volumes horaires</NavLink>
          {user.role === 'ADMIN' && <NavLink to="/build">Construction</NavLink>}
          {user.role === 'ADMIN' && <NavLink to="/admin">Référentiel</NavLink>}
        </nav>
        <div className="app-header__user">
          <span className="app-header__name">{user.displayName}</span>
          {user.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={logout}>Déconnexion</Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<UserDto | null>(null)
  const value: AuthContextValue = {
    user,
    login: setUser,
    logout: () => {
      mockApi.logout()
      setUser(null)
    },
  }
  return (
    <AuthContext.Provider value={value}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
            <Route path="/" element={<RequireAuth><MyWeekPage /></RequireAuth>} />
            <Route path="/view" element={<RequireAuth><ViewPage /></RequireAuth>} />
            <Route path="/hours" element={<RequireAuth><HoursPage /></RequireAuth>} />
            <Route path="/build" element={<RequireAuth admin><BuildPage /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth admin><ReferencePage /></RequireAuth>} />
            <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}
