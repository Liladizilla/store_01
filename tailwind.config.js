/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#15140F',      // near-black warm base
        bone: '#F3EEE2',     // warm paper text/background
        bonedim: '#DCD4BF',
        gold: '#C08A2C',     // signature accent — muted turmeric/gold, not terracotta
        golddim: '#8C6420',
        line: '#33321F',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['"Work Sans"', 'sans-serif'],
      },
      maxWidth: {
        prose: '64ch',
      },
    },
  },
  plugins: [],
}
