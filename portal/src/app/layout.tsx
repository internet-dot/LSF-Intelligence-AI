import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'LSF Builder Pro — Portal de Construtores',
  description: 'Sistema de IA para construtores LSF. Qualificacao automatica de leads, orcamentos, plantas 2D/3D.',
  metadataBase: new URL('https://app.lsfbuilderpro.com'),
  openGraph: {
    title: 'LSF Builder Pro',
    description: 'IA para construtores LSF. Qualifica leads, gera orcamentos e plantas automaticamente.',
    url: 'https://lsfbuilderpro.com',
    siteName: 'LSF Builder Pro',
    locale: 'pt_PT',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" className={inter.variable}>
      <body className="bg-surface min-h-screen font-sans antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
