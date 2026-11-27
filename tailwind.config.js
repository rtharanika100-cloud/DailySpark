/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        canvas: 'rgb(var(--ff-bg) / <alpha-value>)',
        surface: 'rgb(var(--ff-surface) / <alpha-value>)',
        track: 'rgb(var(--ff-track) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--ff-primary) / <alpha-value>)',
          hover: 'rgb(var(--ff-primary-hover) / <alpha-value>)',
          soft: 'rgb(var(--ff-accent) / <alpha-value>)',
        },
        ink: {
          DEFAULT: 'rgb(var(--ff-text) / <alpha-value>)',
          muted: 'rgb(var(--ff-text-secondary) / <alpha-value>)',
        },
        line: {
          DEFAULT: 'rgb(var(--ff-border) / <alpha-value>)',
          hover: 'rgb(var(--ff-border-hover) / <alpha-value>)',
        },
        status: {
          success: 'rgb(var(--ff-success) / <alpha-value>)',
          warning: 'rgb(var(--ff-warning) / <alpha-value>)',
          error: 'rgb(var(--ff-error) / <alpha-value>)',
          info: 'rgb(var(--ff-info) / <alpha-value>)',
        },
      },
      boxShadow: {
        card: 'var(--ff-shadow-card)',
        elevated: 'var(--ff-shadow-elevated)',
      },
    },
  },
  plugins: [],
};
