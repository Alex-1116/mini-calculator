/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#f97316',
        secondary: '#64748b',
        accent: '#334155',
        background: '#1e293b',
        surface: '#334155',
        text: '#f8fafc',
        'text-secondary': '#94a3b8',
      },
    },
  },
  plugins: [],
}

