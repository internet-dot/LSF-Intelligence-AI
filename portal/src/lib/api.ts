const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.lsfbuilderpro.com'

class ApiClient {
  private token: string | null = null

  setToken(token: string | null) {
    this.token = token
    if (token) localStorage.setItem('lsf_token', token)
    else localStorage.removeItem('lsf_token')
  }

  getToken(): string | null {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('lsf_token')
    }
    return this.token
  }

  async fetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken()
    const res = await fetch(`${API_URL}/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
    if (res.status === 401) {
      this.setToken(null)
      if (typeof window !== 'undefined') window.location.href = '/login'
      throw new Error('Unauthorized')
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }))
      throw new Error(err.detail || 'API Error')
    }
    return res.json()
  }

  // Auth
  login(email: string) {
    return this.fetch<{ message: string; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  verify(token: string, code: string) {
    return this.fetch<{ token: string; tenant: any }>('/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ token, code }),
    })
  }

  register(data: { nome_empresa: string; email: string; telefone: string; nif?: string }) {
    return this.fetch<{ token: string; tenant_id: number }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  // Dashboard
  getDashboard() {
    return this.fetch<{ kpis: any; usage_7d: any[] }>('/tenant/dashboard')
  }

  // Credits
  getBalance() {
    return this.fetch('/credits/balance')
  }

  getPackages() {
    return this.fetch<any[]>('/credits/packages')
  }

  purchaseCredits(packageId: number) {
    return this.fetch<{ checkout_url: string }>('/credits/purchase', {
      method: 'POST',
      body: JSON.stringify({ package_id: packageId }),
    })
  }

  getCreditHistory(limit = 50, offset = 0) {
    return this.fetch<{ items: any[]; total: number }>(`/credits/history?limit=${limit}&offset=${offset}`)
  }

  getCreditActions() {
    return this.fetch<any[]>('/credits/actions')
  }

  // Leads
  getLeads(limit = 50, offset = 0) {
    return this.fetch<{ items: any[]; total: number }>(`/tenant/leads?limit=${limit}&offset=${offset}`)
  }

  getLead(id: number) {
    return this.fetch<{ lead: any; projetos: any[]; creditos_gastos: any[] }>(`/tenant/leads/${id}`)
  }

  // Config
  getConfig() {
    return this.fetch('/tenant/config')
  }

  updateConfig(data: Record<string, any>) {
    return this.fetch('/tenant/config', {
      method: 'PATCH',
      body: JSON.stringify(data),
    })
  }

  // WhatsApp
  setupWhatsApp() {
    return this.fetch<{ qr_code: string; status: string }>('/tenant/whatsapp/setup', { method: 'POST' })
  }

  getWhatsAppStatus() {
    return this.fetch<{ status: string; number?: string }>('/tenant/whatsapp/status')
  }

  disconnectWhatsApp() {
    return this.fetch('/tenant/whatsapp/disconnect', { method: 'POST' })
  }

  // GDPR
  exportData() {
    return this.fetch('/tenant/export')
  }

  deleteAccount() {
    return this.fetch('/tenant/account', { method: 'DELETE' })
  }

  // Public
  getStats() {
    return this.fetch('/stats')
  }
}

export const api = new ApiClient()
