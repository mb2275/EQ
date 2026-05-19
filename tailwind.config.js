/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        qaic: {
          navy:        '#002960',
          'navy-deep': '#001a3d',
          maroon:      '#7D0042',
          'maroon-dark': '#700000',
          green:       '#1F5D3A',
          gold:        '#EDB40F',
        },
      },
      fontFamily: {
        sans: ['Arial', 'Liberation Sans', 'Helvetica Neue', 'sans-serif'],
      },
      letterSpacing: {
        stamp: '0.18em',
      },
    },
  },
  plugins: [],
};
