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

  if (loading) return <PortalLayout><div className="animate-pulse h-96 bg-gray-100 rounded-xl" /></PortalLayout>

  return (
    <PortalLayout>
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Configuracao</h2>

        {/* Account info */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Conta</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-500">Empresa:</span> <span className="font-medium">{config?.nome_empresa}</span></div>
            <div><span className="text-gray-500">Email:</span> <span className="font-medium">{config?.email_contacto}</span></div>
            <div><span className="text-gray-500">Plano:</span> <span className="font-medium capitalize">{config?.plano}</span></div>
            <div><span className="text-gray-500">Membro desde:</span> <span className="font-medium">{config?.created_at ? new Date(config.created_at).toLocaleDateString('pt') : '-'}</span></div>
            {config?.trial_ate && <div><span className="text-gray-500">Trial ate:</span> <span className="font-medium">{new Date(config.trial_ate).toLocaleDateString('pt')}</span></div>}
          </div>
        </div>

        {/* Persona config */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Persona do Agente IA</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome do agente</label>
              <input type="text" value={config?.persona_nome || ''} onChange={(e) => update('persona_nome', e.target.value)}
                placeholder="Ex: Miguel, Ana, Carlos" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tom de voz</label>
              <input type="text" value={config?.persona_tom || ''} onChange={(e) => update('persona_tom', e.target.value)}
                placeholder="Ex: profissional e tecnico, casual e simpatico" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Saudacao</label>
              <textarea value={config?.saudacao || ''} onChange={(e) => update('saudacao', e.target.value)} rows={3}
                placeholder="Mensagem de boas-vindas do agente..." className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Marca</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">URL do logo</label>
              <input type="url" value={config?.logo_url || ''} onChange={(e) => update('logo_url', e.target.value)}
                placeholder="https://..." className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cor primaria</label>
              <div className="flex gap-3 items-center">
                <input type="color" value={config?.cor_primaria || '#2E75B6'} onChange={(e) => update('cor_primaria', e.target.value)}
                  className="w-10 h-10 rounded border border-gray-200 cursor-pointer" />
                <input type="text" value={config?.cor_primaria || '#2E75B6'} onChange={(e) => update('cor_primaria', e.target.value)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Notificacoes</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telegram Chat ID</label>
            <input type="text" value={config?.telegram_chat_id || ''} onChange={(e) => update('telegram_chat_id', e.target.value)}
              placeholder="Ex: 1057802876" className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500" />
            <p className="text-xs text-gray-400 mt-1">Use @userinfobot no Telegram para descobrir o seu Chat ID</p>
          </div>
        </div>

        {/* Save */}
        <div className="flex items-center gap-4">
          <button onClick={handleSave} disabled={saving}
            className="px-6 py-2.5 bg-brand-500 text-white rounded-lg font-medium hover:bg-brand-600 disabled:opacity-50 transition-colors">
            {saving ? 'A guardar...' : 'Guardar Alteracoes'}
          </button>
          {message && <span className={`text-sm ${message.startsWith('Erro') ? 'text-red-500' : 'text-green-500'}`}>{message}</span>}
        </div>

        {/* GDPR */}
        <div className="mt-12 border-t border-gray-100 pt-6">
          <h3 className="font-semibold text-gray-900 mb-2">Dados e Privacidade</h3>
          <div className="flex gap-4">
            <button onClick={() => api.exportData().then(d => {
              const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a'); a.href = url; a.download = 'dados_export.json'; a.click()
            })} className="px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">
              Exportar dados (GDPR)
            </button>
            <button onClick={() => {
              if (confirm('ATENCAO: Esta accao e irreversivel. Todos os seus dados serao apagados. Tem a certeza?')) {
                api.deleteAccount().then(() => { localStorage.clear(); window.location.href = '/' })
              }
            }} className="px-4 py-2 text-sm border border-red-200 rounded-lg hover:bg-red-50 text-red-500">
              Apagar conta
            </button>
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
