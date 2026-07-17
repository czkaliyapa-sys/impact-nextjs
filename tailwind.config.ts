import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#65B268',
        'primary-dark': '#4a9a4d',
        'primary-light': '#e8f5e8',
      },
    },
  },
  plugins: [],
};
export default config;
