/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        industrial: {
          900: '#0f172a', // deep blue
          800: '#1e293b', // slate grey
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          accent: '#06b6d4', // vibrant cyan
        }
      }
    },
  },
  plugins: [],
}
