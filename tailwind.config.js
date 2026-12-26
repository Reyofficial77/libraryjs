/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        electric: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
        brand: {
          blue: '#0066FF',
          dark: '#0F172A',
          light: '#F8FAFC',
          border: '#E2E8F0',
        }
      },
      boxShadow: {
        // Disabled shadows per user preference
        DEFAULT: 'none',
        sm: 'none',
        md: 'none',
        lg: 'none',
        xl: 'none',
        '2xl': 'none',
        inner: 'none',
        none: 'none',
      },
      backgroundImage: {
        // Disabled gradients per user preference
        none: 'none',
        'gradient-to-r': 'none',
        'gradient-to-t': 'none',
        'gradient-to-b': 'none',
        'gradient-to-l': 'none',
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
        DEFAULT: '4px',
        md: '4px',
        lg: '8px',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 180ms ease-out both',
        'slide-down': 'slide-down 150ms ease-out both',
        'pulse-soft': 'pulse-soft 1.5s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
