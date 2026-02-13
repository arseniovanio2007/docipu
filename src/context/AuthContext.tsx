'use client'

import * as React from 'react'
import { createContext, useContext } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { SessionProvider } from 'next-auth/react'

type User = {
  id: string
  name: string
  email: string
  role: string
  department?: string | null
  phone?: string | null
  avatar?: string | null
}

type AuthContextData = {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (data: any) => void
  logout: () => void
  update: (data?: any) => Promise<any>
}

const AuthContext = createContext<AuthContextData | null>(null)

function AuthProviderInner({ children }: { children: React.ReactNode }) {
  const { data: session, status, update } = useSession()

  const user = session?.user ? {
    id: session.user.id,
    name: session.user.name || '',
    email: session.user.email || '',
    role: session.user.role || '',
    department: session.user.department,
    phone: session.user.phone,
    avatar: session.user.avatar,
  } : null

  const isAuthenticated = status === 'authenticated'
  const isLoading = status === 'loading'

  function login() {
    console.warn('login() called from AuthContext. Use signIn() from next-auth/react instead.')
  }

  function logout() {
    signOut({ callbackUrl: '/login' })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        update,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AuthProviderInner>
        {children}
      </AuthProviderInner>
    </SessionProvider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider')
  }
  return context
}
