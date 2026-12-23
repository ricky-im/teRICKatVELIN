/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Quiet Luxury × Cinematic Romance × Intimacy Palette
        obsidian: {
          50: '#F5EFE6',
          100: '#E8DFD3',
          200: '#CFC4B6',
          300: '#A69A8E',
          400: '#7D7268',
          500: '#595048',
          600: '#3D3631',
          700: '#27221F',
          800: '#1A1614',
          900: '#120F0D',
          950: '#0C0A09',
        },
        champagne: {
          50: '#FBF8F3',
          100: '#F4ECDF',
          200: '#E8D8BE',
          300: '#DFC5A0',
          400: '#C9A97E',
          500: '#B08D5E',
          600: '#8F6E44',
          700: '#6E5332',
          800: '#4F3B24',
          900: '#332516',
        },
        rosewood: {
          50: '#FAF2F3',
          100: '#F2E1E3',
          200: '#E2BFC4',
          300: '#C9969D',
          400: '#B0747D',
          500: '#8B4A52',
          600: '#6E373E',
          700: '#52262C',
          800: '#3B1B20',
          900: '#261114',
        },
        ivory: {
          50: '#FDFBF7',
          100: '#F7F2EA',
          200: '#EFE7DA',
          300: '#E2D6C3',
          400: '#CFC0AA',
        },
        sage: {
          300: '#A3B5A8',
          400: '#7E9686',
          500: '#5C7464',
          700: '#33453A',
          900: '#1B2620',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        cormorant: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        handwriting: ['"Caveat"', 'cursive'],
      },
      boxShadow: {
        'editorial': '0 24px 60px -15px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(201, 169, 126, 0.12)',
        'editorial-hover': '0 32px 72px -12px rgba(0, 0, 0, 0.88), 0 0 0 1px rgba(201, 169, 126, 0.28)',
        'polaroid-paper': '0 26px 56px -14px rgba(0, 0, 0, 0.82), 0 4px 16px rgba(0, 0, 0, 0.45)',
        'candle': '0 0 40px -8px rgba(201, 169, 126, 0.18)',
        'capsule': '0 20px 50px -10px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(245, 239, 230, 0.08)',
      },
      animation: {
        'float-slow': 'float 9s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 4.5s ease-in-out infinite',
        'shutter': 'shutterFlash 0.35s ease-out forwards',
        'drift': 'drift 26s linear infinite',
        'fade-in': 'fadeIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.72' },
        },
        shutterFlash: {
          '0%': { opacity: '0' },
          '25%': { opacity: '0.92' },
          '100%': { opacity: '0' },
        },
        drift: {
          '0%': { transform: 'translateY(0) translateX(0) rotate(0deg)', opacity: '0' },
          '12%': { opacity: '1' },
          '88%': { opacity: '0.9' },
          '100%': { transform: 'translateY(-105vh) translateX(28px) rotate(180deg)', opacity: '0' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      }
    },
  },
  plugins: [],
}
