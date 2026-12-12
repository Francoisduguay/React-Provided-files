import { createContext, useContext, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { setAccessToken } from '../api/tokens'
import type { UserDto } from '../api/types'

interface AuthContextValue {
  /** Utilisateur connecté, null sinon. */
  user: UserDto | null
  /** Connexion ; lève une ApiError (401 BAD_CREDENTIALS, 403 ACCOUNT_DISABLED…). */
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)

  async function login(email: string, password: string) {
    const res = await authApi.login(email, password)
    setAccessToken(res.accessToken)
    setUser(res.user)
  }

  function logout() {
    setAccessToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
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
