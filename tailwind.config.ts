import type { Config } from 'tailwindcss';
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;
const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { bg: v('bg'), fg: v('fg'), card: v('card'), line: v('line'), muted: v('muted'), accent: v('accent'), 'accent-fg': v('accent-fg'), heat: v('heat') },
      fontFamily: { display: ['var(--font-display)', 'Impact', 'sans-serif'], sans: ['var(--font-body)', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
export default config;
