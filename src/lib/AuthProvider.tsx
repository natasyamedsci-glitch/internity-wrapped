import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { supabase } from './supabase'
import { initializeGuestSession } from './auth'

const AuthContext = createContext<any>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, newSession) => {
        if (!active) return
        setSession(newSession)
        setLoading(false)
      })

    async function startAuth() {
      try {
        await initializeGuestSession()
      } catch (error) {
        if (active) {
          setAuthError(
            error instanceof Error ? error.message : 'Authentication failed'
          )
          setLoading(false)
        }
      }
    }

    startAuth()

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = {
    session,
    user: session?.user ?? null,
    loading,
    authError,
    isAnonymous: session?.user?.is_anonymous ?? false,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}