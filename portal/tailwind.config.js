/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#e8f4fd',
          100: '#b8def8',
          200: '#88c8f3',
          300: '#58b2ee',
          400: '#2e9ce9',
          500: '#2E75B6',
          600: '#255e92',
          700: '#1c476d',
          800: '#133049',
          900: '#0a1924',
        },
      },
    },
  },
  plugins: [],
}
