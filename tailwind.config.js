/** @type {import('tailwindcss').Config} */
module.exports = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    './index.html',
    './account.html',
    './assets/js/validation.js',
    './assets/js/widget.js',
    './assets/js/media-plugins.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        headings: ['Outfit', 'Inter', 'sans-serif'],
        body: ['Inter', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#00c853',
          hover: '#00e676',
          active: '#009624',
        },
        accent: {
          DEFAULT: '#00e676',
          subtle: 'rgba(0, 200, 83, 0.12)',
        },
        surface: {
          DEFAULT: '#1a1d24',
          hover: '#242832',
          elevated: '#12151b',
          dark: '#0d0f12',
        },
        border: {
          subtle: '#2a2e39',
          light: '#697180',
        },
        muted: '#b8bec9',
      },
      boxShadow: {
        'glow-primary': '0 0 16px rgba(0, 200, 83, 0.35)',
        'glow-accent': '0 0 20px rgba(0, 230, 118, 0.4)',
      },
    },
  },
  plugins: [],
};
