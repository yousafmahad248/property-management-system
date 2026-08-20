/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0C2340',
          gold: '#E8A020',
          canvas: '#F4F3EF',
          ink: '#0C1A2E',
        },
      },
    },
  },
  plugins: [],
}
