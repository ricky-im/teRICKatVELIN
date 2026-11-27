/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 1. Bibble Tulip Outer Petal Cyan & Electric Sky Blue (--petal-top, --petal-mid-1, --stem-top)
        turquoise: {
          50: '#ECFEFF',
          100: '#D8F6FF',
          200: '#A5F3FC',
          300: '#60EFFF',
          400: '#59C3FF',
          500: '#22B8CF',
          600: '#14B8A6',
          700: '#0D9488',
          800: '#0F766E',
          900: '#064E3B',
          950: '#042F2E',
        },
        skyblue: {
          50: '#F0F9FF',
          100: '#D8F6FF',
          200: '#BAE6FD',
          300: '#60EFFF',
          400: '#59C3FF',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
        },
        // 2. Bibble Tulip Inner Petal Violet & Lilac (--petal-inner-top, --petal-inner-mid)
        lavender: {
          50: '#F5F3FF',
          100: '#F3E8FF',
          200: '#E9D5FF',
          300: '#D8B4FE',
          400: '#C084FC',
          500: '#A855F7',
          600: '#9333EA',
        },
        // 3. Night Garden & Tulip Base Deep Indigo-Violet (--bg-top, --bg-mid, --bg-bottom, --petal-base)
        deeppurple: {
          400: '#818CF8',
          500: '#6B5BFF',
          600: '#5B3FD9',
          700: '#341669',
          800: '#2E1065',
          900: '#0B112C',
          950: '#060919',
        },
        // 4. Bibble Royal Periwinkle & Violet-Blue (--petal-mid-2, --sparkle-shadow)
        hotpink: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6B5BFF',
          600: '#5842F4',
          700: '#4338CA',
          800: '#3730A3',
        },
        blush: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#818CF8',
          400: '#6B5BFF',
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
        'polaroid': '0 16px 40px rgba(2, 3, 10, 0.55), 0 0 24px rgba(107, 91, 255, 0.14)',
        'polaroid-hover': '0 22px 48px rgba(2, 3, 10, 0.7), 0 0 32px rgba(96, 239, 255, 0.25)',
        'romantic': '0 20px 45px -10px rgba(107, 91, 255, 0.3), 0 8px 20px rgba(89, 195, 255, 0.2)',
        'glow-turquoise': '0 0 25px rgba(96, 239, 255, 0.5)',
        'glow-hotpink': '0 0 25px rgba(107, 91, 255, 0.5)',
        'glow-purple': '0 0 30px rgba(168, 85, 247, 0.45)',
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
