/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'paddock-dark': '#14231c',
        'paddock-green': '#2f5d43',
        'paddock-green-light': '#4f8a68',
        'paddock-cream': '#f6f1e4',
        'paddock-amber': '#e0a72e',
      },
    },
  },
  plugins: [],
}
