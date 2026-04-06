'use client'
import { useEffect, useState } from 'react'
import PortalLayout from '@/components/PortalLayout'
import { api } from '@/lib/api'

export default function WhatsAppPage() {
  const [status, setStatus] = useState<any>(null)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)

  useEffect(() => {
    checkStatus()
  }, [])

  const checkStatus = async () => {
    try {
      const s = await api.getWhatsAppStatus()
      setStatus(s)
    } catch { }
    finally { setLoading(false) }
  }

  const handleSetup = async () => {
    setConnecting(true)
    try {
      const res = await api.setupWhatsApp()
      setQrCode(res.qr_code)
      setStatus({ status: 'waiting_qr' })
      // Poll for connection every 3s
      const interval = setInterval(async () => {
        const s = await api.getWhatsAppStatus()
        if (s.status === 'open' || s.status === 'connected') {
          clearInterval(interval)
          setStatus(s)
          setQrCode(null)
          setConnecting(false)
        }
      }, 3000)
      // Stop polling after 2 min
      setTimeout(() => { clearInterval(interval); setConnecting(false) }, 120000)
    } catch (err: any) {
      alert(err.message)
      setConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    if (!confirm('Tem a certeza que quer desligar o WhatsApp?')) return
    await api.disconnectWhatsApp()
    setStatus({ status: 'disconnected' })
  }

  if (loading) return <PortalLayout><div className="animate-pulse h-64 bg-gray-100 rounded-xl" /></PortalLayout>

  const isConnected = status?.status === 'open' || status?.status === 'connected'

  return (
    <PortalLayout>
      <div className="max-w-xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">WhatsApp</h2>

        <div className="bg-white rounded-xl border border-gray-100 p-8">
          {isConnected ? (
            /* Connected state */
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">WhatsApp Ligado</h3>
              {status?.number && <p className="text-gray-500 mt-1">{status.number}</p>}
              <p className="text-sm text-gray-400 mt-4">
                O agente esta activo neste numero. Todas as mensagens recebidas serao respondidas automaticamente.
              </p>
              <div className="flex gap-3 justify-center mt-6">
                <button onClick={handleDisconnect} className="px-4 py-2 text-sm border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                  Desligar WhatsApp
                </button>
                <button onClick={checkStatus} className="px-4 py-2 text-sm border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
                  Verificar estado
                </button>
              </div>
            </div>
          ) : qrCode ? (
            /* QR Code state */
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Leia o QR Code</h3>
              <div className="bg-white border-4 border-gray-100 rounded-2xl p-4 inline-block mb-4">
                <img src={`data:image/png;base64,${qrCode}`} alt="QR Code" className="w-64 h-64" />
              </div>
              <div className="text-sm text-gray-500 space-y-1">
                <p>1. Abra o WhatsApp no telemovel</p>
                <p>2. Toque em Menu &gt; Dispositivos ligados</p>
                <p>3. Toque em Ligar dispositivo</p>
                <p>4. Leia este codigo</p>
              </div>
              <div className="mt-4 flex items-center justify-center gap-2 text-brand-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-brand-500" />
                <span className="text-sm">A espera da leitura...</span>
              </div>
            </div>
          ) : (
            /* Not connected state */
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">WhatsApp nao ligado</h3>
              <p className="text-sm text-gray-500 mt-2 mb-6">
                Ligue o WhatsApp para que o agente comece a responder automaticamente aos seus leads.
              </p>
              <button onClick={handleSetup} disabled={connecting}
                className="px-6 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 disabled:opacity-50 transition-colors">
                {connecting ? 'A preparar...' : 'Ligar WhatsApp'}
              </button>
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  )
}
