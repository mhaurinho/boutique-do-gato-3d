/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#F98121',
          orangeLight: '#FFA252',
          orangeDark: '#D9640C',
          teal: '#0899AA',
          tealLight: '#17B9CC',
          tealDark: '#056F7C',
          cream: '#FAF6F0',
          sand: '#F2EAE0',
          obsidian: '#090C10',
          charcoal: '#121820',
          ink: '#22262C',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        pill: '25px',
      },
      animation: {
        marquee: 'marquee 32s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
