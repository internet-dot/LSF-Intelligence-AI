'use client'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import { api } from '@/lib/api'

/* ─── Counter Animation Hook ─────────────────────────────────────────────── */
function useCounter(end: number, duration = 2000) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    if (!ref.current || started.current || end === 0) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        const start = 0
        const startTime = performance.now()
        const animate = (now: number) => {
          const progress = Math.min((now - startTime) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setCount(Math.floor(eased * (end - start) + start))
          if (progress < 1) requestAnimationFrame(animate)
        }
        requestAnimationFrame(animate)
      }
    }, { threshold: 0.3 })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [end, duration])

  return { count, ref }
}

/* ─── Data ────────────────────────────────────────────────────────────────── */
const packages = [
  { nome: 'Starter', creditos: 500, preco: 50, desc: 'Para comecar a testar', por_credito: '0.100' },
  { nome: 'Growth', creditos: 1500, preco: 120, desc: 'Mais popular', popular: true, por_credito: '0.080', desconto: 20 },
  { nome: 'Professional', creditos: 5000, preco: 300, desc: 'Para equipas activas', por_credito: '0.060', desconto: 40 },
  { nome: 'Enterprise', creditos: 15000, preco: 750, desc: 'Volume maximo', por_credito: '0.050', desconto: 50 },
]

const features = [
  { icon: '💬', title: 'Agente IA WhatsApp', desc: 'Responde aos seus leads 24/7 via WhatsApp. Qualificacao automatica com IA treinada em construcao LSF.' },
  { icon: '📊', title: 'Orcamentos BOM', desc: 'Orcamentos completos com 497 materiais e precos reais do mercado portugues. Motor BOM calibrado.' },
  { icon: '📐', title: 'Plantas 2D + 3D', desc: 'Gera plantas arquitectonicas e renders 3D fotorrealistas a partir da descricao do cliente.' },
  { icon: '🏷️', title: 'Marca Branca', desc: 'O agente usa o nome da sua empresa, logo e tom de voz. Os seus clientes nunca veem a nossa marca.' },
  { icon: '📋', title: 'Dashboard de Leads', desc: 'Veja todos os leads, projectos e conversoes num painel simples e intuitivo.' },
  { icon: '⚡', title: 'Qualificacao Inteligente', desc: 'Classifica leads automaticamente por potencial, urgencia e tipologia pedida.' },
]

const steps = [
  { num: '1', title: 'Registe-se', desc: 'Crie conta em 30 segundos. Receba 500 creditos gratis para testar.' },
  { num: '2', title: 'Ligue o WhatsApp', desc: 'Leia um QR code — exactamente como o WhatsApp Web. 10 segundos.' },
  { num: '3', title: 'O agente trabalha por si', desc: 'Leads respondidos automaticamente. Orcamentos, plantas e follow-ups sem levantar um dedo.' },
]

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const [stats, setStats] = useState<any>({})
  useEffect(() => { api.getStats().then(setStats).catch(() => {}) }, [])

  const leads = useCounter(stats.leads_totais || 0)
  const orcamentos = useCounter(stats.orcamentos_totais || 0)
  const plantas = useCounter(stats.plantas_totais || 0)

  return (
    <div className="min-h-screen bg-white">
      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-500">LSF Builder Pro</Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="#funcionalidades" className="hover:text-slate-900 transition-colors">Funcionalidades</a>
            <a href="#como-funciona" className="hover:text-slate-900 transition-colors">Como Funciona</a>
            <a href="#precos" className="hover:text-slate-900 transition-colors">Precos</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost text-sm hidden sm:inline-flex">Entrar</Link>
            <Link href="/registar" className="btn-primary text-sm">Comecar Gratis</Link>
          </div>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            Feito em Portugal — 497 materiais, precos reais
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight tracking-tight">
            O agente IA que qualifica leads e gera orcamentos{' '}
            <span className="text-brand-500">LSF</span>
          </h1>
          <p className="mt-5 text-lg sm:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
            Automatize o atendimento via WhatsApp. Orcamentos, plantas 2D/3D e qualificacao inteligente — tudo com a sua marca.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/registar" className="btn-primary text-base px-8 py-3.5">
              Comecar Gratis — 500 Creditos
            </Link>
            <a href="#como-funciona" className="btn-secondary text-base px-8 py-3.5">
              Ver Como Funciona
            </a>
          </div>
        </div>

        {/* ── Stats ──────────────────────────────────────────────────────── */}
        {(stats.leads_totais || stats.orcamentos_totais) && (
          <div className="max-w-3xl mx-auto mt-16 grid grid-cols-3 gap-4">
            {[
              { ref: leads.ref, count: leads.count, label: 'Leads qualificados' },
              { ref: orcamentos.ref, count: orcamentos.count, label: 'Orcamentos gerados' },
              { ref: plantas.ref, count: plantas.count, label: 'Plantas criadas' },
            ].map((s, i) => (
              <div key={i} ref={s.ref} className="text-center p-4 rounded-xl bg-slate-50">
                <div className="text-2xl sm:text-3xl font-bold text-brand-500">{s.count.toLocaleString()}+</div>
                <div className="text-xs sm:text-sm text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Social Proof ────────────────────────────────────────────────── */}
      <section className="py-8 px-4 border-y border-slate-100 bg-slate-50/50">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-slate-400">
          <span>Motor BOM com <strong className="text-slate-600">114 items</strong></span>
          <span className="hidden sm:inline">·</span>
          <span><strong className="text-slate-600">18 categorias</strong> de materiais</span>
          <span className="hidden sm:inline">·</span>
          <span>Aco a <strong className="text-slate-600">7 EUR/kg</strong> calibrado</span>
          <span className="hidden sm:inline">·</span>
          <span>IVA <strong className="text-slate-600">6%</strong> construcao nova</span>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────────── */}
      <section id="funcionalidades" className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Tudo o que precisa para converter mais leads</h2>
            <p className="mt-3 text-slate-500 max-w-xl mx-auto">De qualificacao a orcamento final — o Felipe faz tudo automaticamente.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div key={f.title} className="card-interactive group">
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand-600 transition-colors">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Como Funciona ───────────────────────────────────────────────── */}
      <section id="como-funciona" className="py-16 sm:py-20 px-4 sm:px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Comece em 3 passos</h2>
            <p className="mt-3 text-slate-500">Sem instalacoes. Sem configuracoes tecnicas. 5 minutos.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div key={s.num} className="relative bg-white rounded-xl border border-slate-200 p-6 text-center">
                <div className="w-10 h-10 bg-brand-500 text-white rounded-full flex items-center justify-center text-lg font-bold mx-auto mb-4">{s.num}</div>
                <h3 className="text-base font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/registar" className="btn-primary text-base px-8 py-3.5">Comecar Agora</Link>
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────────────────────── */}
      <section id="precos" className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Precos simples, sem mensalidade</h2>
            <p className="mt-3 text-slate-500">Compre creditos. Use quando quiser. Sem compromisso.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {packages.map((p) => (
              <div key={p.nome} className={`relative bg-white rounded-xl p-6 transition-all duration-200 hover:shadow-lg ${p.popular ? 'border-2 border-brand-500 shadow-md ring-1 ring-brand-100' : 'border border-slate-200 hover:border-brand-200'}`}>
                {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-semibold px-3 py-1 rounded-full">Mais Popular</span>}
                <h3 className="text-lg font-bold text-slate-900">{p.nome}</h3>
                <p className="text-sm text-slate-500 mt-1">{p.desc}</p>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-slate-900">{p.preco}</span>
                  <span className="text-slate-400 ml-1">EUR</span>
                </div>
                <p className="text-sm text-slate-500 mt-1">{p.creditos.toLocaleString()} creditos</p>
                <p className="text-xs text-brand-600 font-medium mt-1">{p.por_credito} EUR/credito</p>
                {p.desconto && <span className="inline-block mt-2 badge bg-green-50 text-green-700">-{p.desconto}%</span>}
                <Link href="/registar" className={`mt-5 block w-full text-center py-2.5 rounded-lg text-sm font-semibold transition-all ${p.popular ? 'bg-brand-500 text-white hover:bg-brand-600' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  Comecar
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust ───────────────────────────────────────────────────────── */}
      <section className="py-12 px-4 bg-slate-50 border-t border-slate-100">
        <div className="max-w-3xl mx-auto text-center">
          <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-500">
            <span className="flex items-center gap-2">🇵🇹 Feito em Portugal</span>
            <span className="flex items-center gap-2">🔒 Dados seguros (RGPD)</span>
            <span className="flex items-center gap-2">💳 Pagamento seguro (Stripe)</span>
            <span className="flex items-center gap-2">📞 Suporte humano</span>
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-20 px-4 bg-brand-500">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Comece hoje com 500 creditos gratis</h2>
          <p className="mt-4 text-brand-100 text-lg">14 dias de trial. Sem cartao de credito. Cancele quando quiser.</p>
          <Link href="/registar" className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 bg-white text-brand-600 rounded-lg text-base font-semibold hover:bg-brand-50 transition-colors">
            Registar Agora
          </Link>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="py-8 px-4 border-t border-slate-100">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <p>LSF Builder Pro — lsfbuilderpro.com</p>
          <div className="flex gap-6">
            <a href="https://casaslsf.com" className="hover:text-slate-600 transition-colors">casaslsf.com</a>
            <a href="mailto:flavianogesso@gmail.com" className="hover:text-slate-600 transition-colors">Contacto</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
