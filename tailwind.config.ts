import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        liturgical: {
          white: '#FFFFFF',
          red: '#DC143C',
          green: '#228B22',
          violet: '#8B008B',
          rose: '#FFB6C1',
          gold: '#FFD700',
        },
      },
      fontFamily: {
        cormorant: ['Cormorant', 'serif'],
        inter: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
