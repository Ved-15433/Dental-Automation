/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        porcelain: '#F7FBFA',
        pearl: '#FFFDF9',
        mint: '#DFF4EE',
        sage: '#8CB8A9',
        teal: '#2B7A78',
        ink: '#14343B',
        cloud: '#EEF5F6',
        champagne: '#F4E7CF',
      },
      boxShadow: {
        luxury: '0 24px 70px rgba(20, 52, 59, 0.12)',
        soft: '0 14px 40px rgba(20, 52, 59, 0.09)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
