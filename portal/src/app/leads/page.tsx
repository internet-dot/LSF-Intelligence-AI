'use client'
import { useEffect, useState } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<any>(null)

  useEffect(() => {
    api.getLeads().then((r) => { setLeads(r.items); setTotal(r.total) }).finally(() => setLoading(false))
  }, [])

  const openLead = async (id: number) => {
    const data = await api.getLead(id)
    setSelected(data)
  }

  return (
    <PortalLayout>
      <div className="max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Leads</h2>
          <span className="text-sm text-gray-500">{total} total</span>
        </div>

        {loading ? (
          <div className="space-y-2">{[1,2,3,4,5].map(i => <div key={i} className="h-14 bg-gray-100 rounded-lg animate-pulse" />)}</div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Nome</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Telefone</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Tipologia</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Area</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Zona</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Score</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Data</th>
                  <th className="px-4 py-3 text-left text-gray-500 font-medium">Proj.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {leads.map((l: any) => (
                  <tr key={l.id} onClick={() => openLead(l.id)} className="hover:bg-gray-50 cursor-pointer">
                    <td className="px-4 py-3 font-medium text-gray-900">{l.nome || 'Sem nome'}</td>
                    <td className="px-4 py-3 text-gray-500">{l.telefone}</td>
                    <td className="px-4 py-3 text-gray-700">{l.tipologia || '-'}</td>
                    <td className="px-4 py-3 text-gray-700">{l.tamanho_desejado_m2 ? `${l.tamanho_desejado_m2} m2` : '-'}</td>
                    <td className="px-4 py-3 text-gray-500">{l.zona || '-'}</td>
                    <td className="px-4 py-3">
                      {l.score ? (
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                          l.score >= 7 ? 'bg-green-50 text-green-600' :
                          l.score >= 4 ? 'bg-yellow-50 text-yellow-600' :
                          'bg-gray-100 text-gray-500'
                        }`}>{l.score}</span>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{l.data_entrada ? new Date(l.data_entrada).toLocaleDateString('pt') : '-'}</td>
                    <td className="px-4 py-3 text-gray-700">{l.num_projetos || 0}</td>
                  </tr>
                ))}
                {leads.length === 0 && (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-400">Sem leads ainda</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Lead Detail Modal */}
        {selected && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">{selected.lead?.nome || 'Lead'}</h3>
                <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                <div><span className="text-gray-500">Telefone:</span> <span className="font-medium">{selected.lead?.telefone}</span></div>
                <div><span className="text-gray-500">Email:</span> <span className="font-medium">{selected.lead?.email || '-'}</span></div>
                <div><span className="text-gray-500">Tipologia:</span> <span className="font-medium">{selected.lead?.tipologia || '-'}</span></div>
                <div><span className="text-gray-500">Area:</span> <span className="font-medium">{selected.lead?.tamanho_desejado_m2 || '-'} m2</span></div>
                <div><span className="text-gray-500">Zona:</span> <span className="font-medium">{selected.lead?.zona || '-'}</span></div>
                <div><span className="text-gray-500">Fase:</span> <span className="font-medium">{selected.lead?.fase_projeto || '-'}</span></div>
              </div>

              {selected.projetos?.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">Projectos ({selected.projetos.length})</h4>
                  <div className="space-y-2">
                    {selected.projetos.map((p: any) => (
                      <div key={p.id} className="bg-gray-50 rounded-lg p-3 text-sm">
                        <span className="font-medium">{p.nome_projeto || p.tipo_obra || 'Projecto'}</span>
                        <span className="text-gray-500 ml-2">{p.tipologia} {p.area_m2}m2</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selected.creditos_gastos?.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Creditos gastos</h4>
                  <div className="space-y-1">
                    {selected.creditos_gastos.map((c: any, i: number) => (
                      <div key={i} className="flex justify-between text-sm text-gray-500">
                        <span>{c.accao}</span>
                        <span className="text-red-500">{c.creditos} cr.</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  )
}
