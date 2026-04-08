/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#dde7ff',
          200: '#b3c8ff',
          300: '#7ea4ff',
          400: '#4d7dff',
          500: '#2258f5',
          600: '#1a46d6',
          700: '#1535ad',
          800: '#122a8a',
          900: '#0e2070',
        },
      },
    },
  },
  plugins: [],
}
