/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require('@jbelborja/expo-kit/tailwind-preset')],
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        laliga: {
          red: '#ff004b',
          dark: '#0b0e17',
          card: '#141a29',
          border: '#222b40',
          hover: '#1b2336',
        },
      },
    },
  },
  plugins: [],
};
