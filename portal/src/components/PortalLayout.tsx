'use client'
import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Sidebar from './Sidebar'

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const { tenant, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !tenant) router.push('/login')
  }, [loading, tenant, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-slate-400">A carregar...</span>
        </div>
      </div>
    )
  }

  if (!tenant) return null

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 lg:pl-8 pt-14 lg:pt-8 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
