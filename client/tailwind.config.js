/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#0b1120',
        panel: '#111a2e',
        line: '#243250',
        ink: '#e2e8f0',
        muted: '#a5b4c8',
        mint: '#5eead4',
        gold: '#fcd34d'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      }
    }
  },
  plugins: []
};
