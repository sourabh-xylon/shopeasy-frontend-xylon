/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'shoptimism-olive': '#4a5d23',
        'shoptimism-bg': '#ede3dc',
        'shoptimism-main-bg': '#ede3dc'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui']
      },
      width: {
        '70': '280px'
      },
      margin: {
        '70': '280px'
      }
    }
  },
  plugins: [],
}
