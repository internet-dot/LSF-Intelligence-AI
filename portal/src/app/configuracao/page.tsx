'use client'
import { useEffect, useState } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

export default function ConfigPage() {
  const [config, setConfig] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.getConfig().then(setConfig).finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    try {
      await api.updateConfig({
        persona_nome: config.persona_nome,
        persona_tom: config.persona_tom,
        saudacao: config.saudacao,
        logo_url: config.logo_url,
        cor_primaria: config.cor_primaria,
        telegram_chat_id: config.telegram_chat_id,
      })
      setMessage('Configuracao guardada!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err: any) {
      setMessage('Erro: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const update = (field: string, value: string) => setConfig((c: any) => ({ ...c, [field]: value }))

  if (loading) return <PortalLayout><div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card animate-pulse h-40" />)}</div></PortalLayout>

  return (
    <PortalLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Configuracao</h2>
          <p className="text-sm text-slate-400 mt-1">Personalize o agente e a sua marca</p>
        </div>

        {/* Account */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Conta</h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div><span className="text-xs text-slate-400 uppercase tracking-wide">Empresa</span><p className="text-slate-900 font-medium">{config?.nome_empresa}</p></div>
            <div><span className="text-xs text-slate-400 uppercase tracking-wide">Email</span><p className="text-slate-900 font-medium">{config?.email_contacto}</p></div>
            <div><span className="text-xs text-slate-400 uppercase tracking-wide">Plano</span><p className="text-slate-900 font-medium capitalize">{config?.plano}</p></div>
            <div><span className="text-xs text-slate-400 uppercase tracking-wide">Membro desde</span><p className="text-slate-900 font-medium">{config?.created_at ? new Date(config.created_at).toLocaleDateString('pt') : '-'}</p></div>
          </div>
        </div>

        {/* Persona */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Persona do Agente IA</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="persona" className="block text-sm font-medium text-slate-700 mb-1.5">Nome do agente</label>
              <input id="persona" type="text" value={config?.persona_nome || ''} onChange={(e) => update('persona_nome', e.target.value)}
                placeholder="Ex: Miguel, Ana, Carlos" className="input" />
            </div>
            <div>
              <label htmlFor="tom" className="block text-sm font-medium text-slate-700 mb-1.5">Tom de voz</label>
              <input id="tom" type="text" value={config?.persona_tom || ''} onChange={(e) => update('persona_tom', e.target.value)}
                placeholder="Ex: profissional e tecnico" className="input" />
            </div>
            <div>
              <label htmlFor="saudacao" className="block text-sm font-medium text-slate-700 mb-1.5">Saudacao</label>
              <textarea id="saudacao" value={config?.saudacao || ''} onChange={(e) => update('saudacao', e.target.value)} rows={3}
                placeholder="Mensagem de boas-vindas..." className="input resize-none" />
            </div>
          </div>

          {/* Preview */}
          {config?.persona_nome && (
            <div className="mt-5 p-4 bg-green-50 rounded-xl border border-green-100">
              <p className="text-xs text-green-600 font-semibold mb-2">Preview da conversa</p>
              <div className="bg-white rounded-lg p-3 shadow-sm text-sm text-slate-700">
                <p className="font-medium text-green-700">{config.persona_nome}</p>
                <p className="mt-1">{config.saudacao || `Ola! Sou o ${config.persona_nome}, assistente da ${config.nome_empresa}.`}</p>
              </div>
            </div>
          )}
        </div>

        {/* Branding */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Marca</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="logo" className="block text-sm font-medium text-slate-700 mb-1.5">URL do logo</label>
              <input id="logo" type="url" value={config?.logo_url || ''} onChange={(e) => update('logo_url', e.target.value)}
                placeholder="https://..." className="input" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Cor primaria</label>
              <div className="flex gap-3 items-center">
                <input type="color" value={config?.cor_primaria || '#2E75B6'} onChange={(e) => update('cor_primaria', e.target.value)}
                  className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer p-0.5" />
                <input type="text" value={config?.cor_primaria || '#2E75B6'} onChange={(e) => update('cor_primaria', e.target.value)}
                  className="input flex-1" />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Notificacoes</h3>
          <div>
            <label htmlFor="telegram" className="block text-sm font-medium text-slate-700 mb-1.5">Telegram Chat ID</label>
            <input id="telegram" type="text" value={config?.telegram_chat_id || ''} onChange={(e) => update('telegram_chat_id', e.target.value)}
              placeholder="Ex: 1057802876" className="input" />
            <p className="text-xs text-slate-400 mt-1.5">Use @userinfobot no Telegram para descobrir o seu Chat ID</p>
          </div>
        </div>

        {/* Save */}
        <div className="flex items-center gap-4">
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? 'A guardar...' : 'Guardar Alteracoes'}
          </button>
          {message && (
            <span className={`text-sm font-medium ${message.startsWith('Erro') ? 'text-red-500' : 'text-green-600'}`}>{message}</span>
          )}
        </div>

        {/* GDPR */}
        <div className="border-t border-slate-100 pt-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Dados e Privacidade</h3>
          <div className="flex gap-3">
            <button onClick={() => api.exportData().then(d => {
              const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'dados_export.json'; a.click()
            })} className="btn-ghost text-xs">
              Exportar dados (RGPD)
            </button>
            <button onClick={() => {
              if (confirm('ATENCAO: Esta accao e irreversivel. Todos os seus dados serao apagados permanentemente. Tem a certeza?')) {
                if (confirm('Ultima confirmacao: quer mesmo apagar a conta e todos os dados?')) {
                  api.deleteAccount().then(() => { localStorage.clear(); window.location.href = '/' })
                }
              }
            }} className="btn-ghost text-xs text-red-500 hover:!bg-red-50">
              Apagar conta
            </button>
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
