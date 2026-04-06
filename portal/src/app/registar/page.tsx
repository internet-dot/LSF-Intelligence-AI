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
    <div className="min-h-screen flex">
      {/* Left — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-500 items-center justify-center p-12">
        <div className="max-w-md text-white">
          <h1 className="text-3xl font-bold">LSF Builder Pro</h1>
          <p className="mt-4 text-brand-100 text-lg leading-relaxed">
            Junte-se a plataforma que esta a transformar a construcao LSF em Portugal.
          </p>
          <div className="mt-10 bg-white/10 backdrop-blur-sm rounded-xl p-6">
            <div className="text-4xl font-bold">500</div>
            <div className="text-brand-100 mt-1">creditos gratis para comecar</div>
            <div className="mt-4 space-y-2 text-sm text-brand-100">
              <p>= 500 mensagens WhatsApp</p>
              <p>= 10 orcamentos completos</p>
              <p>= 6 plantas 2D</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-surface">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Criar conta</h2>
            <p className="text-sm text-slate-500 mt-2">500 creditos gratis. 14 dias de trial. Sem cartao.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="empresa" className="block text-sm font-medium text-slate-700 mb-1.5">Nome da empresa *</label>
              <input id="empresa" type="text" value={form.nome_empresa} onChange={(e) => update('nome_empresa', e.target.value)}
                placeholder="Ex: Construcoes Silva Lda" className="input" required autoFocus />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">Email *</label>
              <input id="email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)}
                placeholder="seu@email.com" className="input" required />
            </div>
            <div>
              <label htmlFor="telefone" className="block text-sm font-medium text-slate-700 mb-1.5">Telefone *</label>
              <input id="telefone" type="tel" value={form.telefone} onChange={(e) => update('telefone', e.target.value)}
                placeholder="+351 9XX XXX XXX" className="input" required />
            </div>
            <div>
              <label htmlFor="nif" className="block text-sm font-medium text-slate-700 mb-1.5">NIF <span className="text-slate-400 font-normal">(opcional)</span></label>
              <input id="nif" type="text" value={form.nif} onChange={(e) => update('nif', e.target.value)}
                placeholder="999 999 999" className="input" />
            </div>
            {error && <p className="text-sm text-red-500 flex items-center gap-1.5"><span>⚠</span>{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? 'A criar conta...' : 'Criar Conta Gratis'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-8">
            Ja tem conta? <Link href="/login" className="text-brand-600 font-medium hover:underline">Entrar</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
