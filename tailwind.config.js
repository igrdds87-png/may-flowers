/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2',
        burgundy: {
          DEFAULT: '#6D1D3A',
          dark: '#54142B',
          light: '#8A2B4D',
        },
        blush: '#E8C5C5',
        gold: '#C5A059',
        graphite: '#1C1C1E',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
