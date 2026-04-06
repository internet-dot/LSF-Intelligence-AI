'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import Link from 'next/link'

export default function RegisterPage() {
  const [form, setForm] = useState({ nome_empresa: '', email: '', telefone: '', nif: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.register(form)
      api.setToken(res.token)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }))

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-brand-500">LSF Builder Pro</h1>
          <p className="text-gray-500 mt-2">Crie a sua conta — 500 creditos gratis</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome da empresa *</label>
              <input type="text" value={form.nome_empresa} onChange={(e) => update('nome_empresa', e.target.value)}
                placeholder="Ex: Construcoes Silva Lda" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)}
                placeholder="seu@email.com" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone *</label>
              <input type="tel" value={form.telefone} onChange={(e) => update('telefone', e.target.value)}
                placeholder="+351 9XX XXX XXX" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">NIF (opcional)</label>
              <input type="text" value={form.nif} onChange={(e) => update('nif', e.target.value)}
                placeholder="999 999 999" className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full py-3 bg-brand-500 text-white rounded-lg font-medium hover:bg-brand-600 transition-colors disabled:opacity-50">
              {loading ? 'A criar conta...' : 'Criar Conta Gratis'}
            </button>
          </form>
          <p className="text-xs text-gray-400 text-center mt-4">14 dias de trial. Sem cartao de credito.</p>
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Ja tem conta? <Link href="/login" className="text-brand-500 hover:underline">Entrar</Link>
        </p>
      </div>
    </div>
  )
}
