/** @type {import('tailwindcss').Config} */
// Palette derived from the Al-Manara logo (emerald #0D4939 / gold #BC9550) and the plan's token scale.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#0F4C3A', 50: '#F0F7F2', 100: '#E4F0E9', 600: '#23775B', 700: '#176149', 800: '#0F4C3A', 900: '#083D30',
          // legacy aliases kept for Phase 1/2 components
          light: '#176149', soft: '#E4F0E9', dark: '#083D30',
        },
        gold: { 100: '#F7EFDF', 300: '#DDC69B', 500: '#C69C53', 700: '#84611F' },
        accent: { DEFAULT: '#C69C53', soft: '#F7EFDF', dark: '#84611F', light: '#DDC69B' },
        canvas: '#F7F6F2',
        warm: '#FCFBF8',
        surface: '#FFFFFF',
        line: { DEFAULT: '#E3E7E1', strong: '#CBD3CB' },
        ink: { DEFAULT: '#202923', muted: '#59645D', faint: '#646E68' },
        success: { DEFAULT: '#126E36', soft: '#DFF3E5' },
        warning: { DEFAULT: '#96520A', soft: '#FDF0D5' },
        danger: { DEFAULT: '#B91C1C', soft: '#FCE4E4' },
        info: { DEFAULT: '#02669A', soft: '#E1F1F9' },
      },
      fontFamily: {
        mushaf: ['"Amiri Quran"', 'Amiri', 'serif'],
        sans: ['"IBM Plex Sans Arabic"', 'Cairo', 'system-ui', 'sans-serif'],
        quran: ['Amiri', '"Traditional Arabic"', 'serif'],
      },
      // Fluid Arabic type scale (plan §5). Arabic needs generous line-height.
      fontSize: {
        display: ['clamp(2.25rem, 1.4rem + 3.6vw, 4rem)', { lineHeight: '1.25', fontWeight: '700' }],
        h1: ['clamp(1.75rem, 1.3rem + 1.6vw, 2.5rem)', { lineHeight: '1.35', fontWeight: '700' }],
        h2: ['clamp(1.5rem, 1.2rem + 1.2vw, 2.125rem)', { lineHeight: '1.4', fontWeight: '700' }],
        h3: ['clamp(1.125rem, 1.05rem + 0.4vw, 1.375rem)', { lineHeight: '1.5', fontWeight: '600' }],
        body: ['1rem', { lineHeight: '1.85' }],
        'body-sm': ['0.875rem', { lineHeight: '1.75' }],
        caption: ['0.8125rem', { lineHeight: '1.6' }],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,40,30,.04)',
        raised: '0 2px 8px rgba(15,40,30,.06), 0 1px 2px rgba(15,40,30,.04)',
        lift: '0 12px 28px -8px rgba(15,40,30,.16)',
        ring: '0 0 0 3px rgba(198,156,83,.35)',
      },
      borderRadius: { md: '8px', lg: '10px', xl: '12px' },
      maxWidth: { page: '76rem', prose: '42rem' },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-in-r': { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        'pop': { from: { opacity: '0', transform: 'scale(.96)' }, to: { opacity: '1', transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(-100%)' } },
      },
      animation: {
        'fade-up': 'fade-up .5s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .25s ease-out both',
        'slide-in-r': 'slide-in-r .28s cubic-bezier(.2,.7,.2,1) both',
        pop: 'pop .2s ease-out both',
        shimmer: 'shimmer 1.6s infinite',
      },
    },
  },
  plugins: [],
};
