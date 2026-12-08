/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#080912',
        surface: '#10111D',
        navy: '#111A35',
        purple: {
          royal: '#7652EF',
          electric: '#9275FF',
        },
        cyan: {
          neon: '#20B9E8',
        },
        gold: {
          champagne: '#F3C36D',
        },
        muted: '#A9ADC3',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(118, 82, 239, 0.45)',
        'glow-cyan': '0 0 36px -10px rgba(32, 185, 232, 0.4)',
        'glow-gold': '0 0 32px -10px rgba(243, 195, 109, 0.35)',
      },
      backgroundImage: {
        'royal-gradient': 'linear-gradient(135deg, #7652EF 0%, #9275FF 50%, #20B9E8 100%)',
        'surface-gradient': 'linear-gradient(180deg, rgba(17, 26, 53, 0.6) 0%, rgba(16, 17, 29, 0.9) 100%)',
      },
    },
  },
  plugins: [],
};
