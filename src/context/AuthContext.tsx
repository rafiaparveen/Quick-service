import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AppUser } from '../lib/types'
import { store, type SignUpInput } from '../lib/store'

interface AuthCtx {
  user: AppUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<AppUser>
  signUp: (input: SignUpInput) => Promise<AppUser>
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = store.onAuth((u) => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  const value: AuthCtx = {
    user,
    loading,
    signIn: async (e, p) => {
      const u = await store.signIn(e, p)
      setUser(u)
      return u
    },
    signUp: async (i) => {
      const u = await store.signUp(i)
      setUser(u)
      return u
    },
    signOut: async () => {
      await store.signOut()
      setUser(null)
    },
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
