/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        scamSafe: '#E8F5E9',
        scamWarning: '#FFF3E0',
        scamDanger: '#FFEBEE',
      }
    },
  },
  plugins: [],
}
