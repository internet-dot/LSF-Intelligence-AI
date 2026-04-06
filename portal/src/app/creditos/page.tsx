'use client'
import { useEffect, useState } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

export default function CreditosPage() {
  const [balance, setBalance] = useState<any>(null)
  const [packages, setPackages] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [actions, setActions] = useState<any[]>([])
  const [tab, setTab] = useState<'comprar' | 'historico' | 'tabela'>('comprar')
  const [loading, setLoading] = useState(true)
  const [buying, setBuying] = useState<number | null>(null)

  useEffect(() => {
    Promise.all([
      api.getBalance().then(setBalance),
      api.getPackages().then(setPackages),
      api.getCreditHistory().then((r) => setHistory(r.items)),
      api.getCreditActions().then(setActions),
    ]).finally(() => setLoading(false))
  }, [])

  const handleBuy = async (pkgId: number) => {
    setBuying(pkgId)
    try {
      const res = await api.purchaseCredits(pkgId)
      window.location.href = res.checkout_url
    } catch (err: any) {
      alert(err.message)
    } finally {
      setBuying(null)
    }
  }

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Creditos</h2>
          <p className="text-sm text-slate-400 mt-1">Compre, acompanhe e gaste</p>
        </div>

        {/* Balance card */}
        {balance && (
          <div className="bg-gradient-to-br from-brand-500 to-brand-700 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-brand-200 text-sm font-medium">Saldo actual</p>
              <p className="text-4xl sm:text-5xl font-bold mt-1">{balance.saldo?.toLocaleString()}</p>
              <p className="text-brand-200 text-sm mt-1">creditos disponiveis</p>
            </div>
            <div className="text-left sm:text-right space-y-1 text-sm text-brand-200">
              <p>Plano: <span className="text-white font-semibold capitalize">{balance.plano}</span></p>
              <p>Comprado: {balance.total_comprado?.toLocaleString()}</p>
              <p>Consumido: {balance.total_consumido?.toLocaleString()}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
          {[
            { key: 'comprar' as const, label: 'Comprar' },
            { key: 'historico' as const, label: 'Historico' },
            { key: 'tabela' as const, label: 'Tabela de Precos' },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-150 ${tab === t.key ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'comprar' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {packages.map((p: any) => (
              <div key={p.id} className={`card-interactive relative ${p.nome === 'Growth' ? 'border-brand-500 border-2 ring-1 ring-brand-100' : ''}`}>
                {p.nome === 'Growth' && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-semibold px-3 py-0.5 rounded-full">Popular</span>}
                <h3 className="text-lg font-bold text-slate-900">{p.nome}</h3>
                <div className="mt-3">
                  <span className="text-3xl font-bold text-slate-900">{Number(p.preco_eur).toFixed(0)}</span>
                  <span className="text-slate-400 ml-1">EUR</span>
                </div>
                <p className="text-sm text-slate-500 mt-1">{p.creditos.toLocaleString()} creditos</p>
                <p className="text-xs text-brand-600 font-medium">{Number(p.preco_por_credito).toFixed(3)} EUR/cr.</p>
                {p.desconto_pct > 0 && <span className="inline-block mt-2 badge bg-green-50 text-green-700">-{p.desconto_pct}%</span>}
                <button onClick={() => handleBuy(p.id)} disabled={buying === p.id}
                  className={`w-full mt-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 ${p.nome === 'Growth' ? 'btn-primary justify-center' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {buying === p.id ? 'A processar...' : 'Comprar'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'historico' && (
          <div className="card overflow-hidden !p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Data</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Tipo</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Descricao</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wide">Creditos</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wide">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {history.map((t: any) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 text-slate-500">{new Date(t.created_at).toLocaleDateString('pt')}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${t.tipo === 'compra' ? 'bg-green-50 text-green-700' : t.tipo === 'bonus' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>{t.tipo}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{t.descricao || t.accao || '-'}</td>
                    <td className={`px-4 py-3 text-right font-semibold ${t.creditos > 0 ? 'text-green-600' : 'text-red-500'}`}>{t.creditos > 0 ? '+' : ''}{t.creditos}</td>
                    <td className="px-4 py-3 text-right text-slate-400">{t.saldo_apos}</td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-12 text-center text-slate-400">Sem transaccoes ainda</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'tabela' && (
          <div className="card overflow-hidden !p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Accao</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Categoria</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wide">Creditos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {actions.map((a: any) => (
                  <tr key={a.accao} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3 text-slate-700 font-medium">{a.nome_display}</td>
                    <td className="px-4 py-3"><span className="badge bg-slate-100 text-slate-600">{a.categoria}</span></td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">{a.creditos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PortalLayout>
  )
}
