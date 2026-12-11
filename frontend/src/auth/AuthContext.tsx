import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { api } from '../api/endpoints'
import type { User } from '../api/types'

interface AuthState {
  token: string | null
  user: User | null
  isAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const STORAGE_KEY = 'stubs.session'
const AuthContext = createContext<AuthState | null>(null)

function readSession(): { token: string; user: User } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/** Keeps the logged-in user and their JWT, and persists them across page reloads. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readSession)

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.login({ email, password })
    setSession(result)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(result))
    } catch {
      // Storage can be unavailable (private mode); the session still works until reload.
    }
  }, [])

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      await api.register({ name, email, password })
      await login(email, password)
    },
    [login],
  )

  const logout = useCallback(() => {
    setSession(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const value = useMemo<AuthState>(
    () => ({
      token: session?.token ?? null,
      user: session?.user ?? null,
      isAdmin: session?.user.role === 'admin',
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
