/**
 * Tailwind CSS — konfigurasi untuk build statis
 * Diteks dari `tailwind.config` di script.js (yang masih dipakai saat CDN).
 * Saat build, script.js TIDAK akan lagi set tailwind.config.
 */
module.exports = {
  // Semua file HTML/JS yang dipindai untuk ekstrak class Tailwind
  content: ['./index.html', './404.html', './blog-data.js', './script.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'] },
      colors: {
        primary:  '#080c16',
        secondary:'#3b82f6',
        accent:   '#06b6d4',
        darkCard: '#101725'
      },
      // xs breakpoint didefinisikan secara default oleh Tailwind (480px)
      animation: {
        'float':      'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow':  'spin 15s linear infinite',
      }
    }
  },
  plugins: []
};
