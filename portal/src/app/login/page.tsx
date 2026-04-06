'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [magicToken, setMagicToken] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'email' | 'code'>('email')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, verify } = useAuth()
  const router = useRouter()

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const token = await login(email)
      setMagicToken(token)
      setStep('code')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await verify(magicToken, code)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-500 items-center justify-center p-12">
        <div className="max-w-md text-white">
          <h1 className="text-3xl font-bold">LSF Builder Pro</h1>
          <p className="mt-4 text-brand-100 text-lg leading-relaxed">
            O agente IA que qualifica leads, gera orcamentos e planta arquitectonica — tudo automatico, com a sua marca.
          </p>
          <div className="mt-10 space-y-4">
            {['Responde 24/7 via WhatsApp', '497 materiais, precos reais', 'Plantas 2D + Renders 3D'].map((t) => (
              <div key={t} className="flex items-center gap-3 text-brand-100">
                <svg className="w-5 h-5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-surface">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              {step === 'email' ? 'Entrar' : 'Verificar codigo'}
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              {step === 'email' ? 'Aceda ao portal de construtores' : `Enviamos um codigo para ${email}`}
            </p>
          </div>

          {step === 'email' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com" className="input" required autoFocus />
              </div>
              {error && <p className="text-sm text-red-500 flex items-center gap-1.5"><span>⚠</span>{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
                {loading ? 'A enviar...' : 'Enviar codigo de acesso'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-slate-700 mb-1.5">Codigo de 6 digitos</label>
                <input id="code" type="text" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000" className="input text-center text-2xl tracking-[0.3em] font-bold" maxLength={6} required autoFocus />
              </div>
              {error && <p className="text-sm text-red-500 flex items-center gap-1.5"><span>⚠</span>{error}</p>}
              <button type="submit" disabled={loading || code.length !== 6} className="btn-primary w-full justify-center py-3">
                {loading ? 'A verificar...' : 'Entrar'}
              </button>
              <button type="button" onClick={() => { setStep('email'); setCode(''); setError('') }} className="btn-ghost w-full justify-center">
                Usar outro email
              </button>
            </form>
          )}

          <p className="text-center text-sm text-slate-400 mt-8">
            Nao tem conta? <Link href="/registar" className="text-brand-600 font-medium hover:underline">Registar gratis</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
