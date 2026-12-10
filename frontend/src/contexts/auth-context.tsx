import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  clearSession,
  getStoredUser,
  getToken,
  setSession,
  updateStoredUser,
  type AuthUser,
} from '@/lib/auth'
import { apolloClient } from '@/lib/apollo'

type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  signIn: (token: string, user: AuthUser, remember: boolean) => void
  signOut: () => void
  setUser: (user: AuthUser) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(() =>
    getToken() ? getStoredUser() : null,
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user && getToken()),
      signIn: (token, nextUser, remember) => {
        setSession(token, nextUser, remember)
        setUserState(nextUser)
      },
      signOut: () => {
        clearSession()
        setUserState(null)
        void apolloClient.clearStore()
      },
      setUser: (nextUser) => {
        updateStoredUser(nextUser)
        setUserState(nextUser)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
