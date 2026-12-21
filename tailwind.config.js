/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#020617',
        surface: '#0f172a',
        card: '#1e293b',
        surfaceVariant: '#334155',
        primary: '#6366f1',
        secondary: '#8b5cf6',
        tertiary: '#10b981',
      },
    },
  },
  plugins: [],
}
