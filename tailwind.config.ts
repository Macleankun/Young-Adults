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
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
        serif: ['var(--font-heading)', 'Georgia', 'serif'],
        script: ['var(--font-heading)', 'Georgia', 'serif'],
      },
      colors: {
        paper: '#EBF1F6',
        well: '#DEE8F0',
        ink: '#102A3A',
        spruce: {
          DEFAULT: '#102C3D',
          hover: '#1A3E54',
          soft: '#DDE8EF',
        },
        copper: {
          DEFAULT: '#C2562B',
          hover: '#A74721',
          soft: '#FBF0EA',
        },
        gold: {
          DEFAULT: '#B85A2A',
          light: '#E39A6D',
          soft: '#FBF0EA',
        },
        crimson: '#C2562B',
        hairline: '#D2DFE8',
        slate: {
          950: '#020617',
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
