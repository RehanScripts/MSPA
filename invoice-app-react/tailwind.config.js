/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#1a56db',
          700: '#1e429f',
          800: '#1e3a8a',
          900: '#1e293b',
        },
      },
      animation: {
        'aurora': 'aurora 60s ease infinite',
        'float': 'float 6s ease-in-out infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.5s ease-out',
      },
      keyframes: {
        aurora: {
          '0%, 100%': {
            transform: 'translate(0%, 0%) rotate(0deg)',
            opacity: '0.3',
          },
          '25%': {
            transform: 'translate(10%, 10%) rotate(90deg)',
            opacity: '0.5',
          },
          '50%': {
            transform: 'translate(0%, 20%) rotate(180deg)',
            opacity: '0.3',
          },
          '75%': {
            transform: 'translate(-10%, 10%) rotate(270deg)',
            opacity: '0.5',
          },
        },
        float: {
          '0%, 100%': {
            transform: 'translateY(0px)',
          },
          '50%': {
            transform: 'translateY(-20px)',
          },
        },
        slideUp: {
          '0%': {
            transform: 'translateY(100px)',
            opacity: '0',
          },
          '100%': {
            transform: 'translateY(0)',
            opacity: '1',
          },
        },
        fadeIn: {
          '0%': {
            opacity: '0',
          },
          '100%': {
            opacity: '1',
          },
        },
      },
    },
  },
  plugins: [],
}
