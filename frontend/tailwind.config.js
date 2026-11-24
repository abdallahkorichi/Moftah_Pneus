/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          red: '#E31B23',
          'red-hover': '#C0131A',
          dark: '#111827',
          gray: '#F3F4F6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        arabic: ['Cairo', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
