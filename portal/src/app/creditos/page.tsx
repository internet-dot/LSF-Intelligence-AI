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
      <div className="max-w-5xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Creditos</h2>

        {/* Balance card */}
        {balance && (
          <div className="bg-brand-500 text-white rounded-xl p-6 mb-8 flex items-center justify-between">
            <div>
              <p className="text-brand-100 text-sm">Saldo actual</p>
              <p className="text-4xl font-bold mt-1">{balance.saldo?.toLocaleString()}</p>
              <p className="text-brand-200 text-sm mt-1">creditos disponiveis</p>
            </div>
            <div className="text-right">
              <p className="text-brand-100 text-sm">Plano: {balance.plano}</p>
              <p className="text-brand-200 text-sm mt-1">Total comprado: {balance.total_comprado?.toLocaleString()}</p>
              <p className="text-brand-200 text-sm">Total consumido: {balance.total_consumido?.toLocaleString()}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
          {[
            { key: 'comprar' as const, label: 'Comprar' },
            { key: 'historico' as const, label: 'Historico' },
            { key: 'tabela' as const, label: 'Tabela de Precos' },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === t.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'comprar' && (
          <div className="grid md:grid-cols-4 gap-4">
            {packages.map((p: any) => (
              <div key={p.id} className="bg-white border border-gray-100 rounded-xl p-6">
                <h3 className="text-lg font-bold text-gray-900">{p.nome}</h3>
                <div className="mt-3">
                  <span className="text-3xl font-bold">{Number(p.preco_eur).toFixed(0)}</span>
                  <span className="text-gray-500"> EUR</span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{p.creditos.toLocaleString()} creditos</p>
                <p className="text-xs text-brand-500">{Number(p.preco_por_credito).toFixed(3)} EUR/cr.</p>
                {p.desconto_pct > 0 && (
                  <span className="inline-block mt-2 bg-green-50 text-green-600 text-xs px-2 py-1 rounded-full">-{p.desconto_pct}%</span>
                )}
                <button onClick={() => handleBuy(p.id)} disabled={buying === p.id}
                  className="w-full mt-4 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600 disabled:opacity-50 transition-colors">
                  {buying === p.id ? 'A processar...' : 'Comprar'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'historico' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Data</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Tipo</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Descricao</th>
                  <th className="px-4 py-3 text-right text-gray-500 font-medium">Creditos</th>
                  <th className="px-4 py-3 text-right text-gray-500 font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {history.map((t: any) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{new Date(t.created_at).toLocaleDateString('pt')}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        t.tipo === 'compra' ? 'bg-green-50 text-green-600' :
                        t.tipo === 'bonus' ? 'bg-blue-50 text-blue-600' :
                        'bg-red-50 text-red-600'
                      }`}>{t.tipo}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{t.descricao || t.accao || '-'}</td>
                    <td className={`px-4 py-3 text-right font-medium ${t.creditos > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {t.creditos > 0 ? '+' : ''}{t.creditos}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500">{t.saldo_apos}</td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">Sem transaccoes</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'tabela' && (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Accao</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Categoria</th>
                  <th className="px-4 py-3 text-right text-gray-500 font-medium">Creditos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {actions.map((a: any) => (
                  <tr key={a.accao} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-700">{a.nome_display}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">{a.categoria}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-gray-900">{a.creditos}</td>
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
