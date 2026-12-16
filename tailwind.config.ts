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
        heading: ['var(--font-heading)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'Times New Roman', 'serif'],
        script: ['Georgia', 'serif'],
      },
      colors: {
        paper: '#F9F8F5',
        well: '#F1EFEA',
        ink: '#141518',
        gold: {
          DEFAULT: '#A66F12',
          light: '#D9A441',
          soft: '#FBF6EA',
        },
        crimson: '#7A1624',
        hairline: '#E4E1DA',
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
