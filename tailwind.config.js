/** @type {import('tailwindcss').Config} */

/*
 * Uzbek ornamental patterns as inline SVG data URIs.
 * - suzani: 8-point star (girih) tile, used as a subtle background texture
 * - ikat:   repeating diamond band, used as a decorative border strip
 * `#` must be URL-encoded as %23 inside data URIs.
 */
const suzani = (color, opacity) =>
  `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><g fill='none' stroke='${color}' stroke-width='1' opacity='${opacity}'><path d='M32 8 L38 26 L56 32 L38 38 L32 56 L26 38 L8 32 L26 26 Z'/><rect x='25' y='25' width='14' height='14' transform='rotate(45 32 32)'/><circle cx='32' cy='32' r='3'/><path d='M0 0 L10 0 L0 10 Z M64 0 L54 0 L64 10 Z M0 64 L10 64 L0 54 Z M64 64 L54 64 L64 54 Z'/></g></svg>")`;

const ikat = `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='12' viewBox='0 0 48 12'><path d='M0 6 L12 0 L24 6 L12 12 Z' fill='%23d97706'/><path d='M24 6 L36 0 L48 6 L36 12 Z' fill='%2314532d'/><circle cx='12' cy='6' r='2' fill='%23fef3c7'/><circle cx='36' cy='6' r='2' fill='%23fef3c7'/></svg>")`;

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#14532d',
          'green-dark': '#0d3a1f',
          gold: '#d97706',
          'gold-light': '#f59e0b',
          cream: '#fef3c7',
          'cream-light': '#fffbeb',
          brown: '#292524',
        },
        // Dark theme used on the Login / Register pages
        auth: {
          bg: '#0c1412',
          panel: '#111b18',
          field: '#151f1c',
          border: '#25322e',
          tab: '#2a3833',
          teal: '#3dbaa9',
          'teal-light': '#5fd3c1',
          muted: '#9aa8a3',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      backgroundImage: {
        suzani: suzani('%23d97706', '0.18'),
        'suzani-light': suzani('%23fef3c7', '0.14'),
        ikat,
      },
      backgroundSize: {
        'ikat-size': '48px 12px',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'zoom-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s ease-out both',
        'fade-in': 'fade-in 0.3s ease-out both',
        'zoom-in': 'zoom-in 0.35s ease-out both',
        'spin-slow': 'spin-slow 40s linear infinite',
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(41, 37, 36, 0.25)',
        'card-hover': '0 20px 40px -12px rgba(20, 83, 45, 0.35)',
      },
    },
  },
  plugins: [],
};
