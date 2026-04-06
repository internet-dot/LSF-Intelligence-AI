'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { api } from './api'

interface Tenant {
  id: number
  nome_empresa: string
  plano: string
}

interface AuthContextType {
  tenant: Tenant | null
  loading: boolean
  login: (email: string) => Promise<string>
  verify: (token: string, code: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = api.getToken()
    if (token) {
      api.getConfig()
        .then((config: any) => {
          setTenant({ id: config.id || 0, nome_empresa: config.nome_empresa, plano: config.plano })
        })
        .catch(() => {
          api.setToken(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email: string) => {
    const res = await api.login(email)
    return res.token
  }

  const verify = async (token: string, code: string) => {
    const res = await api.verify(token, code)
    api.setToken(res.token)
    setTenant(res.tenant)
  }

  const logout = () => {
    api.setToken(null)
    setTenant(null)
    window.location.href = '/login'
  }

  return (
    <AuthContext.Provider value={{ tenant, loading, login, verify, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
