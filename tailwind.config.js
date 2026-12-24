/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0a1224',
          900: '#0f172a',
          800: '#1e293b',
          700: '#334155',
        },
        skywash: {
          50: '#f5f9ff',
          100: '#ebf3ff',
          200: '#d6e6ff',
          300: '#b3d1ff',
        },
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        accent: {
          cyan: '#0ea5e9',
          amber: '#f59e0b',
          emerald: '#10b981',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        soft: '0 10px 35px -10px rgba(15, 23, 42, 0.08)',
        'soft-lg': '0 20px 55px -16px rgba(15, 23, 42, 0.12)',
        'blue-glow': '0 14px 36px -10px rgba(37, 99, 235, 0.32)',
        float: '0 24px 48px -12px rgba(15, 23, 42, 0.18)',
      },
    },
  },
  plugins: [],
};
