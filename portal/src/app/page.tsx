'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

const packages = [
  { nome: 'Starter', creditos: 500, preco: 50, desc: 'Ideal para comecar' },
  { nome: 'Growth', creditos: 1500, preco: 120, desc: 'Mais popular', popular: true },
  { nome: 'Professional', creditos: 5000, preco: 300, desc: 'Para equipas activas' },
  { nome: 'Enterprise', creditos: 15000, preco: 750, desc: 'Volume maximo' },
]

const features = [
  { title: 'Agente IA WhatsApp', desc: 'Responde automaticamente a leads 24/7 com IA treinada em LSF.' },
  { title: 'Orcamentos Automaticos', desc: 'Orcamentos BOM completos com 497 materiais e precos reais do mercado.' },
  { title: 'Plantas 2D + Renders 3D', desc: 'Gera plantas e visualizacoes 3D a partir da descricao do cliente.' },
  { title: 'Marca Branca', desc: 'O agente usa o nome da sua empresa, logo e tom de voz personalizado.' },
  { title: 'Dashboard de Leads', desc: 'Acompanhe todos os leads, projectos e conversoes num so lugar.' },
  { title: 'Qualificacao Inteligente', desc: 'Classifica leads automaticamente por potencial e urgencia.' },
]

export default function LandingPage() {
  const [stats, setStats] = useState<any>({})

  useEffect(() => {
    api.getStats().then(setStats).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-brand-500">LSF Builder Pro</h1>
          <div className="flex gap-4">
            <Link href="/login" className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">Entrar</Link>
            <Link href="/registar" className="px-4 py-2 text-sm bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors">Comecar Gratis</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-gray-900 leading-tight">
            O seu agente IA que qualifica leads e gera orcamentos LSF
          </h2>
          <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto">
            Automatize o atendimento de leads via WhatsApp. Orcamentos, plantas 2D/3D e qualificacao inteligente — tudo com a sua marca.
          </p>
          <div className="mt-10 flex gap-4 justify-center">
            <Link href="/registar" className="px-8 py-3 bg-brand-500 text-white rounded-lg text-lg font-medium hover:bg-brand-600 transition-colors">
              Comecar Gratis — 500 Creditos
            </Link>
            <a href="#precos" className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg text-lg font-medium hover:bg-gray-50 transition-colors">
              Ver Precos
            </a>
          </div>
          {stats.leads_totais && (
            <div className="mt-12 flex gap-8 justify-center text-center">
              <div><span className="text-3xl font-bold text-brand-500">{stats.leads_totais}+</span><p className="text-sm text-gray-500">Leads qualificados</p></div>
              <div><span className="text-3xl font-bold text-brand-500">{stats.orcamentos_totais}+</span><p className="text-sm text-gray-500">Orcamentos gerados</p></div>
              <div><span className="text-3xl font-bold text-brand-500">{stats.plantas_totais}+</span><p className="text-sm text-gray-500">Plantas criadas</p></div>
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">Tudo o que precisa para converter mais leads</h3>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h4 className="text-lg font-semibold text-gray-900">{f.title}</h4>
                <p className="mt-2 text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="precos" className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-4">Precos simples, sem surpresas</h3>
          <p className="text-center text-gray-500 mb-12">Compre creditos. Use quando quiser. Sem mensalidade obrigatoria.</p>
          <div className="grid md:grid-cols-4 gap-6">
            {packages.map((p) => (
              <div key={p.nome} className={`bg-white p-6 rounded-xl border-2 transition-shadow hover:shadow-lg ${p.popular ? 'border-brand-500 shadow-md' : 'border-gray-100'}`}>
                {p.popular && <span className="inline-block bg-brand-500 text-white text-xs px-2 py-1 rounded-full mb-3">Mais Popular</span>}
                <h4 className="text-xl font-bold text-gray-900">{p.nome}</h4>
                <p className="text-sm text-gray-500 mt-1">{p.desc}</p>
                <div className="mt-4">
                  <span className="text-4xl font-bold text-gray-900">{p.preco}</span>
                  <span className="text-gray-500"> EUR</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{p.creditos} creditos</p>
                <p className="text-xs text-brand-500 mt-1">{(p.preco / p.creditos).toFixed(2)} EUR/credito</p>
                <Link href="/registar" className="mt-6 block w-full text-center py-2.5 rounded-lg text-sm font-medium bg-brand-500 text-white hover:bg-brand-600 transition-colors">
                  Comecar
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-brand-500">
        <div className="max-w-3xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-white">Comece hoje com 500 creditos gratis</h3>
          <p className="mt-4 text-brand-100 text-lg">14 dias de trial. Sem cartao de credito. Cancele quando quiser.</p>
          <Link href="/registar" className="mt-8 inline-block px-8 py-3 bg-white text-brand-500 rounded-lg text-lg font-medium hover:bg-brand-50 transition-colors">
            Registar Agora
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-gray-500">
          <p>LSF Builder Pro — lsfbuilderpro.com</p>
          <div className="flex gap-6">
            <a href="https://casaslsf.com" className="hover:text-gray-900">casaslsf.com</a>
            <a href="mailto:flavianogesso@gmail.com" className="hover:text-gray-900">Contacto</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
