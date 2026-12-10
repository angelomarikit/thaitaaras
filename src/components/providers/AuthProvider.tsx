import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  getAdminFromCurrentSession,
  isSupabaseAdminAuthEnabled,
  loadAdminUserForSession,
  signInAdmin,
  signOutAdmin,
} from '@/lib/adminAuth'
import { getSupabaseClient } from '@/lib/supabase'
import { AuthContext } from '@/hooks/useAuth'
import type { AdminUser } from '@/types'

const AUTH_KEY = 'thai-taaras-admin-session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const supabaseAuth = isSupabaseAdminAuthEnabled()

  useEffect(() => {
    let cancelled = false

    async function bootstrap() {
      try {
        if (supabaseAuth) {
          const admin = await getAdminFromCurrentSession()
          if (!cancelled) setUser(admin)
          return
        }

        const raw = localStorage.getItem(AUTH_KEY)
        if (raw && !cancelled) setUser(JSON.parse(raw) as AdminUser)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void bootstrap()

    if (!supabaseAuth) {
      return () => {
        cancelled = true
      }
    }

    const sb = getSupabaseClient()
    if (!sb) {
      return () => {
        cancelled = true
      }
    }

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      void (async () => {
        if (!session?.user?.email) {
          setUser(null)
          return
        }
        setUser(await loadAdminUserForSession(session.user.id, session.user.email))
      })()
    })

    return () => {
      cancelled = true
      sub.subscription.unsubscribe()
    }
  }, [supabaseAuth])

  const value = useMemo(
    () => ({
      user,
      isLoading,
      async login(email: string, password: string) {
        if (supabaseAuth) {
          const next = await signInAdmin(email, password)
          setUser(next)
          return
        }

        if (!email.trim() || !password.trim()) {
          throw new Error('Email and password are required')
        }
        const next: AdminUser = {
          id: 'admin-1',
          email: email.trim(),
          name: 'Thai Taaras Admin',
        }
        localStorage.setItem(AUTH_KEY, JSON.stringify(next))
        setUser(next)
      },
      async logout() {
        if (supabaseAuth) await signOutAdmin()
        localStorage.removeItem(AUTH_KEY)
        setUser(null)
      },
    }),
    [user, isLoading, supabaseAuth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}