/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rural: {
          50: '#FAF8F5',
          100: '#F5EFEB',
          200: '#EADCCE',
          300: '#D9BEA6',
          400: '#C59A7A',
          500: '#B27B52', // Terracotta warm
          600: '#9B613D',
          700: '#7E4B2F',
          800: '#643C27',
          900: '#4F3021',
        },
        forest: {
          50: '#F2F8F4',
          100: '#E1EFE4',
          200: '#C2DFCA',
          300: '#96C6A4',
          400: '#65A779',
          500: '#418B57', // Forest green
          600: '#306F44',
          700: '#275837',
          800: '#22462E',
          900: '#1C3A27',
        },
        ochre: {
          50: '#FEF9F0',
          100: '#FDF1DD',
          200: '#FAE1B8',
          300: '#F5CA87',
          400: '#EEAD54',
          500: '#E79029', // Warm Ochre
          600: '#CB721E',
          700: '#A4531B',
          800: '#83421B',
          900: '#6C3819',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'elevated': '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
