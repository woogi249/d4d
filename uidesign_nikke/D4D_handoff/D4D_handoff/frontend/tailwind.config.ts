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
        display: ['var(--font-syne)', 'sans-serif'],
        sans: ['var(--font-ibm-plex-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-ibm-plex-mono)', 'ui-monospace', 'monospace'],
      },
      colors: {
        bg: {
          base: '#0a0e17',
          surface: '#0f1520',
          card: '#141c2e',
          hover: '#1a2540',
          elevated: '#1e2d45',
        },
        border: {
          subtle: '#1e2d45',
          muted: '#243350',
          DEFAULT: '#243350',
        },
        text: {
          primary: '#e8edf5',
          secondary: '#8899b4',
          muted: '#4a5a72',
          dim: '#2d3d55',
        },
        risk: {
          critical: '#ff3b3b',
          high: '#ff8a3d',
          medium: '#ffd23d',
          low: '#7a8fa6',
          clear: '#39d98a',
        },
        accent: {
          DEFAULT: '#00c2ff',
          dim: 'rgba(0,194,255,0.15)',
        },
      },
      animation: {
        'pulse-red': 'pulse-red 2s ease-in-out infinite',
        'glow-red': 'glow-red 2s ease-in-out infinite',
        'ping-slow': 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-in-right': 'slide-in-right 0.35s cubic-bezier(0.25,0.1,0.25,1)',
        'modal-enter': 'modal-enter 0.25s ease-out',
      },
      keyframes: {
        'pulse-red': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        'glow-red': {
          '0%, 100%': { boxShadow: '0 0 8px rgba(255,59,59,0.4), 0 0 20px rgba(255,59,59,0.15)' },
          '50%': { boxShadow: '0 0 20px rgba(255,59,59,0.8), 0 0 40px rgba(255,59,59,0.35), 0 0 60px rgba(255,59,59,0.15)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'modal-enter': {
          from: { opacity: '0', transform: 'scale(0.96) translateY(-8px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      boxShadow: {
        'glow-critical': '0 0 12px rgba(255,59,59,0.5), 0 0 30px rgba(255,59,59,0.2)',
        'glow-high': '0 0 12px rgba(255,138,61,0.5), 0 0 30px rgba(255,138,61,0.2)',
        'glow-medium': '0 0 12px rgba(255,210,61,0.5)',
        'glow-accent': '0 0 12px rgba(0,194,255,0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
