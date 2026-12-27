/** @type {import('tailwindcss').Config} */
export default {
  future: { hoverOnlyWhenSupported: true }, // no sticky hover after a tap
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: 'rgb(var(--ink-950) / <alpha-value>)', 900: 'rgb(var(--ink-900) / <alpha-value>)', 800: 'rgb(var(--ink-800) / <alpha-value>)', 700: 'rgb(var(--ink-700) / <alpha-value>)', line: 'rgb(var(--ink-line) / <alpha-value>)', mute: '#8A8A93' },
        volt: { DEFAULT: 'rgb(var(--volt) / <alpha-value>)', deep: 'rgb(var(--volt-deep) / <alpha-value>)', soft: 'rgb(var(--volt-soft) / <alpha-value>)' },
        win: '#22C55E', loss: '#EF4444',
      },
      fontFamily: {
        display: ['Unbounded', 'Manrope', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        pixel: ['"Pixelify Sans"', 'monospace'],
      },
      boxShadow: { volt: '0 0 0 1px rgb(var(--volt) / .35), 0 8px 30px -8px rgb(var(--volt) / .45)' },
    },
  },
  plugins: [],
}
