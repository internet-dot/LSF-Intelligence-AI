'use client'
import { useEffect, useState } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

function KpiCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getDashboard().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  const k = data?.kpis || {}

  return (
    <PortalLayout>
      <div className="max-w-6xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>

        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 bg-gray-100 rounded-xl" />)}
            </div>
          </div>
        ) : (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <KpiCard label="Saldo" value={k.saldo_actual?.toLocaleString() || 0} sub="creditos" />
              <KpiCard label="Leads (7 dias)" value={k.leads_7d || 0} sub={`${k.total_leads || 0} total`} />
              <KpiCard label="Orcamentos" value={k.total_orcamentos || 0} />
              <KpiCard label="Score Agente" value={Math.round(k.score_medio || 0)} sub="/100" />
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              <KpiCard label="Leads (30 dias)" value={k.leads_30d || 0} />
              <KpiCard label="Plantas geradas" value={k.total_plantas || 0} />
              <KpiCard label="Creditos consumidos" value={k.total_consumido?.toLocaleString() || 0} />
            </div>

            {/* Usage chart placeholder */}
            {data?.usage_7d && data.usage_7d.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h3 className="text-sm font-medium text-gray-500 mb-4">Consumo ultimos 7 dias</h3>
                <div className="flex items-end gap-2 h-32">
                  {data.usage_7d.map((d: any, i: number) => {
                    const max = Math.max(...data.usage_7d.map((x: any) => x.consumo))
                    const pct = max > 0 ? (d.consumo / max) * 100 : 0
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div className="w-full bg-brand-100 rounded-t" style={{ height: `${Math.max(pct, 4)}%` }}>
                          <div className="w-full h-full bg-brand-500 rounded-t" />
                        </div>
                        <span className="text-xs text-gray-400">{new Date(d.dia).toLocaleDateString('pt', { weekday: 'short' })}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </PortalLayout>
  )
}
