'use client'
import { useEffect, useState } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  useEffect(() => {
    api.getLeads().then((r) => { setLeads(r.items); setTotal(r.total) }).finally(() => setLoading(false))
  }, [])

  const openLead = async (id: number) => {
    setDetailLoading(true)
    try {
      const data = await api.getLead(id)
      setSelected(data)
    } catch { }
    finally { setDetailLoading(false) }
  }

  const scoreColor = (s: number) => s >= 7 ? 'bg-green-50 text-green-700' : s >= 4 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'

  return (
    <PortalLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Leads</h2>
            <p className="text-sm text-slate-400 mt-1">{total} leads no total</p>
          </div>
        </div>

        {loading ? (
          <div className="card !p-0 overflow-hidden">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-slate-50 animate-pulse">
                <div className="w-8 h-8 bg-slate-100 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-slate-100 rounded w-32" />
                  <div className="h-2 bg-slate-50 rounded w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : leads.length === 0 ? (
          <div className="card text-center py-16">
            <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">👥</div>
            <h3 className="text-base font-semibold text-slate-900">Sem leads ainda</h3>
            <p className="text-sm text-slate-500 mt-2 max-w-xs mx-auto">Os leads aparecem aqui quando o agente IA receber a primeira mensagem no WhatsApp.</p>
          </div>
        ) : (
          <div className="card overflow-hidden !p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Nome</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Telefone</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Tipologia</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Area</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Score</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {leads.map((l: any) => (
                    <tr key={l.id} onClick={() => openLead(l.id)} className="hover:bg-brand-50/30 cursor-pointer transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{l.nome || 'Sem nome'}</div>
                        {l.zona && <div className="text-xs text-slate-400">{l.zona}</div>}
                      </td>
                      <td className="px-4 py-3 text-slate-500 font-mono text-xs">{l.telefone}</td>
                      <td className="px-4 py-3 text-slate-700">{l.tipologia || '-'}</td>
                      <td className="px-4 py-3 text-slate-700">{l.tamanho_desejado_m2 ? `${l.tamanho_desejado_m2} m²` : '-'}</td>
                      <td className="px-4 py-3">{l.score ? <span className={`badge ${scoreColor(l.score)}`}>{l.score}</span> : <span className="text-slate-300">-</span>}</td>
                      <td className="px-4 py-3 text-slate-400 text-xs">{l.data_entrada ? new Date(l.data_entrada).toLocaleDateString('pt') : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Lead Detail Sheet */}
        {selected && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelected(null)} />
            <div className="relative w-full max-w-lg bg-white shadow-2xl overflow-y-auto animate-slide-up">
              <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between z-10">
                <h3 className="text-lg font-bold text-slate-900">{selected.lead?.nome || 'Lead'}</h3>
                <button onClick={() => setSelected(null)} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors" aria-label="Fechar">
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['Telefone', selected.lead?.telefone],
                    ['Email', selected.lead?.email],
                    ['Tipologia', selected.lead?.tipologia],
                    ['Area', selected.lead?.tamanho_desejado_m2 ? `${selected.lead.tamanho_desejado_m2} m²` : null],
                    ['Zona', selected.lead?.zona],
                    ['Fase', selected.lead?.fase_projeto],
                  ].map(([label, val]) => (
                    <div key={label as string}>
                      <span className="text-xs text-slate-400 uppercase tracking-wide">{label}</span>
                      <p className="text-slate-900 font-medium mt-0.5">{val || '-'}</p>
                    </div>
                  ))}
                </div>

                {selected.projetos?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Projectos ({selected.projetos.length})</h4>
                    <div className="space-y-2">
                      {selected.projetos.map((p: any) => (
                        <div key={p.id} className="bg-slate-50 rounded-lg p-3 text-sm">
                          <span className="font-medium text-slate-900">{p.nome_projeto || p.tipo_obra || 'Projecto'}</span>
                          <span className="text-slate-400 ml-2">{p.tipologia} {p.area_m2}m²</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selected.creditos_gastos?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Creditos gastos</h4>
                    <div className="space-y-1">
                      {selected.creditos_gastos.map((c: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm py-1">
                          <span className="text-slate-500">{c.accao}</span>
                          <span className="text-red-500 font-medium">{c.creditos} cr.</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  )
}
