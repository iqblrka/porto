/* Minify JS (script.js, blog-data.js) dengan Terser.
   Jalankan via `npm run build:js`. File di-minify in-place. */
const terser = require('terser');
const fs = require('fs');
const path = require('path');

const files = ['script.js', 'blog-data.js'];

(async () => {
  for (const name of files) {
    const full = path.resolve(__dirname, '..', name);
    const src = fs.readFileSync(full, 'utf8');
    const out = await terser.minify(src, {
      compress: { ecma: 2020, module: false },
      mangle: { safari10: true },
      output: { ecma: 2020, comments: false },
    });
    if (out.error) {
      console.error(`Gagal minify ${name}:`, out.error);
      process.exitCode = 1;
      continue;
    }
    // Tambahkan komentar kecil di awal agar tetap teridentifikasi
    const header = `/*! ${name} (minified) */\n`;
    fs.writeFileSync(full, header + out.code);
    const before = src.length, after = (header + out.code).length;
    console.log(`${name}: ${(before/1024).toFixed(1)}KB -> ${(after/1024).toFixed(1)}KB`);
  }
  console.log('JS minify selesai.');
})().catch(e => { console.error(e); process.exit(1); });
