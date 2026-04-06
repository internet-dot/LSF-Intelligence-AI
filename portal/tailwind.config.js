/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // ─── CORES ───────────────────────────────────────────────────────────
      colors: {
        // Primary — Steel Blue (baseado em #2E75B6)
        brand: {
          50:  '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#2E75B6', // cor original — CTA, sidebar activo, logo
          600: '#1D5D96', // hover do primario
          700: '#1A4F82', // links sobre fundo claro
          800: '#1E3A5F', // texto sobre brand-100
          900: '#1E2D45', // titulos em contextos de marca
          950: '#0F1A2A', // quase preto azulado
        },
        // Surface
        surface: '#F8FAFC',
      },

      // ─── TIPOGRAFIA ──────────────────────────────────────────────────────
      fontFamily: {
        sans: [
          'var(--font-inter)',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
      },

      // ─── SOMBRAS ─────────────────────────────────────────────────────────
      boxShadow: {
        sm:     '0 1px 2px rgba(15, 23, 42, 0.06)',
        DEFAULT: '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.05)',
        md:     '0 4px 6px rgba(15, 23, 42, 0.07), 0 2px 4px rgba(15, 23, 42, 0.06)',
        lg:     '0 10px 15px rgba(15, 23, 42, 0.08), 0 4px 6px rgba(15, 23, 42, 0.05)',
        xl:     '0 20px 25px rgba(15, 23, 42, 0.10), 0 8px 10px rgba(15, 23, 42, 0.06)',
        '2xl':  '0 25px 50px rgba(15, 23, 42, 0.12)',
        'focus-brand': '0 0 0 3px rgba(46, 117, 182, 0.25)',
        'focus-red':   '0 0 0 3px rgba(239, 68, 68, 0.25)',
        'card-hover':  '0 4px 12px rgba(46, 117, 182, 0.12)',
      },

      // ─── ANIMACOES ───────────────────────────────────────────────────────
      animation: {
        'fade-in':    'fadeIn 0.2s ease-out',
        'slide-up':   'slideUp 0.2s ease-out',
        'slide-down': 'slideDown 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
