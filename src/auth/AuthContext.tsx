import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { refreshSession, setSessionExpiredHandler } from '../api/client'
import { clearTokens, getRefreshToken, saveTokens } from '../api/tokens'
import type { UserDto } from '../api/types'
import { Loader } from '../components/ui'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Vrai si l'utilisateur a été déconnecté parce que sa session n'a pas pu être renouvelée. */
  sessionExpired: boolean
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [sessionExpired, setSessionExpired] = useState(false)
  // Au chargement, une session peut être restaurée à partir du jeton de rafraîchissement.
  const [restoring, setRestoring] = useState(() => getRefreshToken() !== null)

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null)
      setSessionExpired(true)
    })
    if (!getRefreshToken()) return
    refreshSession()
      .then((tokens) => setUser(tokens?.user ?? null))
      .catch(() => setUser(null)) // serveur injoignable : retour à la connexion, le jeton est conservé
      .finally(() => setRestoring(false))
  }, [])

  async function login(email: string, password: string) {
    const tokens = await authApi.login(email, password)
    saveTokens(tokens)
    setSessionExpired(false)
    setUser(tokens.user)
  }

  function logout() {
    clearTokens()
    setSessionExpired(false)
    setUser(null)
  }

  if (restoring) return <Loader label="Restauration de la session…" />
  return <AuthContext.Provider value={{ user, sessionExpired, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth doit être utilisé sous <AuthProvider>')
  return value
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}
