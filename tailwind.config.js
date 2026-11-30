/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        studio: {
          dark: '#0F172A',      // Slate 900 background
          card: '#1E293B',      // Slate 800 elevated cards
          cardHover: '#283548', // Hover state
          border: '#334155',    // Slate 700 subtle border
          muted: '#94A3B8',     // Slate 400 text
          light: '#F8FAFC',     // Slate 50 text
        },
        primary: {
          DEFAULT: '#6366F1',   // Electric Indigo
          hover: '#4F46E5',
          light: '#818CF8',
          glow: 'rgba(99, 102, 241, 0.35)',
        },
        reward: {
          DEFAULT: '#10B981',   // Emerald
          hover: '#059669',
          light: '#34D399',
          glow: 'rgba(16, 185, 129, 0.35)',
        },
        accent: {
          purple: '#A855F7',
          pink: '#EC4899',
          amber: '#F59E0B',
          cyan: '#06B6D4',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'studio': '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.4)',
        'glow-primary': '0 0 20px -3px rgba(99, 102, 241, 0.45)',
        'glow-reward': '0 0 20px -3px rgba(16, 185, 129, 0.45)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
      }
    },
  },
  plugins: [],
}
