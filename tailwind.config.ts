import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#0c0b0a',
          1: '#141210',
          2: '#1c1a18',
          3: '#242220',
        },
        ink: {
          DEFAULT: '#ede9e3',
          muted: '#7a746d',
          faint: '#3d3a36',
        },
        amber: {
          DEFAULT: '#c8893a',
          hover: '#d4963f',
          dim: '#7a5220',
        },
        line: '#2a2724',
        'type-movie': '#c8893a',
        'type-show': '#60a5fa',
        'type-anime': '#a78bfa',
        'type-doc': '#34d399',
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
      aspectRatio: {
        poster: '2/3',
      },
    },
  },
  plugins: [],
}

export default config
