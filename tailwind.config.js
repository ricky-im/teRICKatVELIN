/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 1. Turquoise / Sky Blue
        turquoise: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
        },
        skyblue: {
          50: '#F0F9FF',
          100: '#E0F2FE',
          200: '#BAE6FD',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
        },
        // 2. Purple / Lavender / Deep Purple
        lavender: {
          50: '#FAF5FF',
          100: '#F3E8FF',
          200: '#E9D5FF',
          300: '#D8B4FE',
          400: '#C084FC',
          500: '#A855F7',
          600: '#9333EA',
        },
        deeppurple: {
          400: '#9333EA',
          500: '#7E22CE',
          600: '#6B21A8',
          700: '#581C87',
          800: '#3B0764',
          900: '#2E1065',
          950: '#170633',
        },
        // 3. Pink / Hot Pink / Blush
        hotpink: {
          300: '#FDA4AF',
          400: '#FB7185',
          500: '#F43F5E',
          600: '#E11D48',
          700: '#BE123C',
          800: '#9F1239',
        },
        blush: {
          50: '#FDF2F8',
          100: '#FCE7F3',
          200: '#FBCFE8',
          300: '#F472B6',
          400: '#EC4899',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        handwriting: ['"Caveat"', 'cursive'],
        dancing: ['"Dancing Script"', 'cursive'],
      },
      boxShadow: {
        'polaroid': '0 14px 32px rgba(46, 16, 101, 0.08), 0 2px 8px rgba(20, 184, 166, 0.06)',
        'polaroid-hover': '0 22px 48px rgba(46, 16, 101, 0.16), 0 8px 18px rgba(244, 63, 94, 0.12)',
        'romantic': '0 20px 45px -10px rgba(168, 85, 247, 0.22), 0 8px 20px rgba(45, 212, 191, 0.15)',
        'glow-turquoise': '0 0 25px rgba(45, 212, 191, 0.45)',
        'glow-hotpink': '0 0 25px rgba(244, 63, 94, 0.45)',
        'glow-purple': '0 0 30px rgba(168, 85, 247, 0.4)',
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
