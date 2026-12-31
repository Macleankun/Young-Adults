import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['var(--font-heading)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-heading)', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        script: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      colors: {
        paper: '#F6F2EB',
        well: '#ECE6DC',
        ink: '#111215',
        obsidian: '#0A0B0E',
        charcoal: '#14161D',
        spruce: {
          DEFAULT: '#111215',
          hover: '#22252C',
          soft: '#ECE6DC',
        },
        copper: {
          DEFAULT: '#B8281E',
          hover: '#981F17',
          soft: '#FBECE9',
        },
        gold: {
          DEFAULT: '#F2A154',
          light: '#F7C286',
          soft: '#FEF4E8',
        },
        crimson: '#B8281E',
        amberGlow: '#F2A154',
        hairline: '#DDD5C9',
        slate: {
          950: '#0A0B0E',
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
