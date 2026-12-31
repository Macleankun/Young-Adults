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
        paper: '#F4F3EF',
        well: '#EAE8E2',
        ink: '#111215',
        obsidian: '#0A0B0E',
        charcoal: '#12141A',
        spruce: {
          DEFAULT: '#111215',
          hover: '#22252C',
          soft: '#EAE8E2',
        },
        copper: {
          DEFAULT: '#DC3F27',
          hover: '#BA311C',
          soft: '#FDECE8',
        },
        gold: {
          DEFAULT: '#DC3F27',
          light: '#F27D63',
          soft: '#FDECE8',
        },
        crimson: '#DC3F27',
        hairline: '#DDDAD2',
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
