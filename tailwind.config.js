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
        cream: { 50: '#FAFAF8', 100: '#F4F4F0', 200: '#E8E8E2' },
        forest: {
          50: '#EFF6FF', 100: '#DBEAFE', 200: '#BFDBFE', 300: '#93C5FD', 400: '#60A5FA',
          500: '#2563EB', 600: '#1D4ED8', 700: '#1E40AF', 800: '#1E3A8A', 900: '#172554',
        },
        tomato: { 50: '#FEF2F2', 100: '#FEE2E2', 200: '#FECACA', 500: '#DC2626', 600: '#B91C1C', 700: '#991B1B' },
        saffron: { 50: '#FFF7ED', 100: '#FFEDD5', 200: '#FED7AA', 500: '#EA580C', 600: '#C2410C', 700: '#9A3412' },
        ink: { 900: '#18181B', 700: '#3F3F46', 500: '#71717A', 400: '#A1A1AA', 300: '#D4D4D8', 200: '#E4E4E7', 100: '#F4F4F5' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(24,24,27,.04), 0 6px 20px -12px rgba(24,24,27,.10)',
        pop: '0 12px 40px -8px rgba(24,24,27,.28)',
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
