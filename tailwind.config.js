/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCF9',
          100: '#FAF7F2',
          200: '#F5EFEB',
          300: '#EAE2D8',
          400: '#DDD2C3',
          500: '#C7B9A5',
        },
        blush: {
          50: '#FFF7F7',
          100: '#FFEDED',
          200: '#FFD9DC',
          300: '#FFBAC1',
          400: '#FF8D9A',
          500: '#F45B69',
          600: '#DF3245',
        },
        rosegold: {
          50: '#FAF6F4',
          100: '#F5EDE8',
          200: '#EBDAD3',
          300: '#DDBFB4',
          400: '#CA9C8D',
          500: '#B87D6C',
          600: '#9E6150',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'serif'],
        handwriting: ['"Caveat"', 'cursive'],
        dancing: ['"Dancing Script"', 'cursive'],
      },
      boxShadow: {
        'polaroid': '0 12px 32px rgba(90, 60, 50, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)',
        'polaroid-hover': '0 20px 45px rgba(90, 60, 50, 0.15), 0 6px 16px rgba(0, 0, 0, 0.06)',
        'romantic': '0 15px 35px -5px rgba(244, 91, 105, 0.15), 0 5px 15px rgba(184, 125, 108, 0.08)',
        'soft-glow': '0 0 25px rgba(255, 186, 193, 0.45)',
        'inner-lens': 'inset 0 0 30px rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 2s infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
        'shutter': 'shutterFlash 0.3s ease-out forwards',
        'drift': 'drift 12s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(2deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.88', transform: 'scale(1.03)' },
        },
        shutterFlash: {
          '0%': { opacity: '0' },
          '30%': { opacity: '0.95' },
          '100%': { opacity: '0' },
        },
        drift: {
          '0%': { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: '0' },
          '10%': { opacity: '0.8' },
          '90%': { opacity: '0.8' },
          '100%': { transform: 'translateY(-100vh) translateX(40px) rotate(360deg)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
