/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index-vite.html",
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: "#4f46e5",
        accent: "#7c3aed",
        emergency: "#dc2626",
        background: "#F5F5F7"
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
