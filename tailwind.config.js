/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      screens: { xs: '400px' },
      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'ui-serif', 'serif'],
      },
      colors: {
        cream: { 50: '#FDFBF6', 100: '#F8F3E8', 200: '#EFE7D4' },
        forest: {
          50: '#EEF5F0', 100: '#D7E8DC', 200: '#B1D2BB', 300: '#82B493', 400: '#528F68',
          500: '#357350', 600: '#265C40', 700: '#1E4A34', 800: '#173B29', 900: '#102B1E',
        },
        tomato: { 50: '#FFF2EE', 100: '#FFDFD5', 200: '#FFC2B0', 500: '#E8512B', 600: '#CC3F1B', 700: '#A83214' },
        saffron: { 50: '#FFF8E6', 100: '#FFEDBF', 200: '#FFDC85', 500: '#F0A424', 600: '#C9820B', 700: '#8F5B06' },
        ink: { 900: '#1B2420', 700: '#3A453F', 500: '#667168', 400: '#8E988F', 300: '#C8CEC5', 200: '#E4E3DA', 100: '#F0EFE8' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(27,36,32,.04), 0 8px 24px -12px rgba(27,36,32,.12)',
        pop: '0 12px 40px -8px rgba(16,43,30,.35)',
      },
      keyframes: {
        slideUp: { from: { transform: 'translateY(24px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        rise: { from: { transform: 'translateY(8px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
      },
      animation: {
        slideUp: 'slideUp .28s cubic-bezier(.2,.8,.2,1)',
        fadeIn: 'fadeIn .2s ease-out',
        rise: 'rise .3s ease-out',
      },
    },
  },
  plugins: [],
};
