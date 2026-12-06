/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // HikeMate palette: forest green, warm sand, and an orange "ember" accent.
      colors: {
        forest: {
          50: '#f0f7f2',
          100: '#dbede0',
          200: '#b9dbc3',
          300: '#8cc19e',
          400: '#5ea177',
          500: '#3d8459',
          600: '#2c6a46',
          700: '#24553a',
          800: '#1f4430',
          900: '#1a3828',
          950: '#0c1d14',
        },
        sand: {
          50: '#fbf8f3',
          100: '#f5efe4',
          200: '#ebdfc9',
          300: '#ddc8a5',
          400: '#cdab7d',
          500: '#c09462',
          600: '#b07f55',
          700: '#936548',
          800: '#78533f',
          900: '#614535',
          950: '#34231b',
        },
        ember: {
          50: '#fff6ed',
          100: '#ffead4',
          400: '#f59e4b',
          500: '#ee7e22',
          600: '#d96514',
          700: '#b44d12',
        },
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(26 56 40 / 0.06), 0 4px 16px rgb(26 56 40 / 0.06)',
        lift: '0 2px 4px rgb(26 56 40 / 0.08), 0 12px 32px rgb(26 56 40 / 0.12)',
      },
    },
  },
  plugins: [],
};
