/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    './index.html',
    './account.html',
    './assets/js/theme.js',
    './assets/js/store.js',
    './assets/js/app.js',
    './assets/js/validation.js',
    './assets/js/widget.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        headings: ['Outfit', 'Inter', 'sans-serif'],
        body: ['Inter', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: 'rgb(var(--rgb-brand) / <alpha-value>)',
          hover: 'rgb(var(--rgb-brand-hover) / <alpha-value>)',
          active: 'rgb(var(--rgb-brand-active) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--rgb-accent) / <alpha-value>)',
          subtle: 'var(--color-accent-subtle)',
        },
        surface: {
          DEFAULT: 'rgb(var(--rgb-surface) / <alpha-value>)',
          hover: 'rgb(var(--rgb-surface-hover) / <alpha-value>)',
          elevated: 'rgb(var(--rgb-surface-elevated) / <alpha-value>)',
          dark: 'rgb(var(--rgb-bg) / <alpha-value>)',
        },
        border: {
          subtle: 'rgb(var(--rgb-border-subtle) / <alpha-value>)',
          light: 'rgb(var(--rgb-border) / <alpha-value>)',
        },
        ink: 'rgb(var(--rgb-text) / <alpha-value>)',
        muted: 'rgb(var(--rgb-muted) / <alpha-value>)',
        onbrand: 'var(--color-on-brand)',
      },
      boxShadow: {
        'glow-primary': 'var(--shadow-glow-primary)',
        'glow-accent': 'var(--shadow-glow-accent)',
      },
    },
  },
  plugins: [],
};
