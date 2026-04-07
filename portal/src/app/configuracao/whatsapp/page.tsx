'use client'
import { useEffect, useState, useRef } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

export default function WhatsAppPage() {
  const [status, setStatus] = useState<any>(null)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    checkStatus()
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const checkStatus = async () => {
    try { const s = await api.getWhatsAppStatus(); setStatus(s) } catch { }
    finally { setLoading(false) }
  }

  const handleSetup = async () => {
    setConnecting(true)
    try {
      const res = await api.setupWhatsApp()
      setQrCode(res.qr_code)
      setStatus({ status: 'waiting_qr' })
      intervalRef.current = setInterval(async () => {
        const s = await api.getWhatsAppStatus()
        if (s.status === 'open' || s.status === 'connected') {
          if (intervalRef.current) clearInterval(intervalRef.current)
          setStatus(s); setQrCode(null); setConnecting(false)
        }
      }, 3000)
      setTimeout(() => { if (intervalRef.current) clearInterval(intervalRef.current); setConnecting(false) }, 120000)
    } catch (err: any) { alert(err.message); setConnecting(false) }
  }

  const handleDisconnect = async () => {
    if (!confirm('Tem a certeza que quer desligar o WhatsApp?')) return
    await api.disconnectWhatsApp()
    setStatus({ status: 'disconnected' })
  }

  if (loading) return <PortalLayout><div className="card animate-pulse h-64" /></PortalLayout>

  const isConnected = status?.status === 'open' || status?.status === 'connected'

  return (
    <PortalLayout>
      <div className="space-y-6 max-w-xl">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">WhatsApp</h2>
          <p className="text-sm text-slate-400 mt-1">Ligue o WhatsApp para activar o agente IA</p>
        </div>

        <div className="card">
          {isConnected ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900">WhatsApp Ligado</h3>
              {status?.number && <p className="text-slate-500 mt-1 font-mono">{status.number}</p>}
              <p className="text-sm text-slate-400 mt-4 max-w-sm mx-auto">
                O agente esta activo neste numero. Todas as mensagens recebidas sao respondidas automaticamente.
              </p>
              <div className="flex gap-3 justify-center mt-6">
                <button onClick={handleDisconnect} className="btn-ghost text-red-500 hover:!bg-red-50 text-sm">Desligar</button>
                <button onClick={checkStatus} className="btn-ghost text-sm">Verificar estado</button>
              </div>
            </div>
          ) : qrCode ? (
            <div className="text-center py-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Leia o QR Code</h3>
              <div className="bg-white border-2 border-slate-100 rounded-2xl p-4 inline-block mb-6 shadow-lg">
                <img src={qrCode?.startsWith('data:') ? qrCode : `data:image/png;base64,${qrCode}`} alt="QR Code WhatsApp" className="w-56 h-56 sm:w-64 sm:h-64" />
              </div>
              <div className="text-sm text-slate-500 space-y-1.5 max-w-xs mx-auto">
                <p><span className="inline-flex w-5 h-5 bg-brand-50 text-brand-600 rounded-full text-xs items-center justify-center mr-2 font-bold">1</span>Abra o WhatsApp no telemovel</p>
                <p><span className="inline-flex w-5 h-5 bg-brand-50 text-brand-600 rounded-full text-xs items-center justify-center mr-2 font-bold">2</span>Menu &gt; Dispositivos ligados</p>
                <p><span className="inline-flex w-5 h-5 bg-brand-50 text-brand-600 rounded-full text-xs items-center justify-center mr-2 font-bold">3</span>Ligar dispositivo &gt; Leia o codigo</p>
              </div>
              <div className="mt-6 flex items-center justify-center gap-2 text-brand-500">
                <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm font-medium">A espera da leitura...</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900">WhatsApp nao ligado</h3>
              <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">
                Ligue o seu WhatsApp para que o agente IA comece a responder aos seus leads automaticamente.
              </p>
              <button onClick={handleSetup} disabled={connecting} className="btn-primary mt-6 !bg-green-600 hover:!bg-green-700">
                {connecting ? 'A preparar...' : 'Ligar WhatsApp'}
              </button>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="card !bg-slate-50 !border-slate-200">
          <h4 className="text-sm font-semibold text-slate-700 mb-2">Como funciona?</h4>
          <ul className="text-sm text-slate-500 space-y-1.5">
            <li>O processo e identico a ligar o WhatsApp Web — leia o QR code e pronto.</li>
            <li>O agente passa a responder a TODAS as mensagens recebidas neste numero.</li>
            <li>Pode desligar a qualquer momento sem perder dados.</li>
          </ul>
        </div>
      </div>
    </PortalLayout>
  )
}
