/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0F17',
        charcoal: '#161B26',
        cyanAccent: '#00F2FE',
        blueAccent: '#4FACFE',
        lavender: '#8EC5FC',
        indigoLight: '#E0C3FC'
      }
    },
  },
  plugins: [],
}
