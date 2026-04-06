'use client'
import { useEffect, useState } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

function KpiCard({ label, value, sub, trend, icon }: { label: string; value: string | number; sub?: string; trend?: string; icon: string }) {
  return (
    <div className="card group hover:shadow-card-hover transition-all duration-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center text-lg group-hover:scale-110 transition-transform">{icon}</div>
      </div>
      {trend && <p className="text-xs text-green-600 font-medium mt-3 flex items-center gap-1"><span>↑</span>{trend}</p>}
    </div>
  )
}

function EmptyState({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="card text-center py-12">
      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-xl">📊</div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto">{desc}</p>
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
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-400 mt-1">Visao geral da sua conta</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-3 bg-slate-100 rounded w-20 mb-3" />
                <div className="h-8 bg-slate-100 rounded w-16 mb-2" />
                <div className="h-2 bg-slate-50 rounded w-24" />
              </div>
            ))}
          </div>
        ) : !data?.kpis ? (
          <EmptyState title="Sem dados ainda" desc="Os KPIs aparecem depois do primeiro lead ser processado." />
        ) : (
          <>
            {/* Primary KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard label="Saldo" value={k.saldo_actual?.toLocaleString() || 0} sub="creditos disponiveis" icon="💰" />
              <KpiCard label="Leads (7d)" value={k.leads_7d || 0} sub={`${k.total_leads || 0} total`} icon="👥" />
              <KpiCard label="Orcamentos" value={k.total_orcamentos || 0} icon="📊" />
              <KpiCard label="Score IA" value={Math.round(k.score_medio || 0)} sub="media 30 dias" icon="⚡" />
            </div>

            {/* Secondary KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <KpiCard label="Leads (30d)" value={k.leads_30d || 0} icon="📅" />
              <KpiCard label="Plantas" value={k.total_plantas || 0} icon="📐" />
              <KpiCard label="Creditos gastos" value={k.total_consumido?.toLocaleString() || 0} icon="📉" />
            </div>

            {/* Usage chart */}
            {data?.usage_7d && data.usage_7d.length > 0 && (
              <div className="card">
                <h3 className="text-sm font-semibold text-slate-900 mb-4">Consumo ultimos 7 dias</h3>
                <div className="flex items-end gap-1.5 h-36">
                  {data.usage_7d.map((d: any, i: number) => {
                    const max = Math.max(...data.usage_7d.map((x: any) => x.consumo))
                    const pct = max > 0 ? (d.consumo / max) * 100 : 0
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                        <span className="text-xs text-slate-400 font-medium">{d.consumo}</span>
                        <div className="w-full rounded-t-md bg-brand-100 relative" style={{ height: `${Math.max(pct, 8)}%` }}>
                          <div className="absolute inset-0 bg-brand-500 rounded-t-md opacity-80 hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-[10px] text-slate-400">{new Date(d.dia).toLocaleDateString('pt', { weekday: 'short' })}</span>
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
