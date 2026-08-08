/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 20px 80px rgba(9, 18, 36, 0.28)',
      },
      colors: {
        ink: '#10233f',
        sand: '#f3ead7',
        ember: '#ef6c4d',
        saffron: '#f4a261',
        teal: '#2a9d8f',
      },
    },
  },
  plugins: [],
};
