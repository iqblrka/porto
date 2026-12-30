/* Loading screen seperti template Naresh-Khatri/3d-portfolio (preloader):
   layar penuh warna background, persen besar 72px di kanan bawah (opacity .75,
   dibulatkan ke kelipatan 5), hitung 0->100 selama 2,5 detik, lalu overlay
   meluncur ke atas 0,8 detik ease cubic-bezier(.76,0,.24,1) dengan tepi bawah
   melengkung (SVG curve) yang merata saat keluar. */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var style = document.createElement('style');
  style.textContent =
    '#pf-loader{position:fixed;inset:0;height:100dvh;width:100dvw;z-index:9999;' +
    'background:#080c16;display:flex;align-items:flex-end;justify-content:flex-end;' +
    'padding:0 60px 30px;box-sizing:border-box;transition:transform .8s cubic-bezier(.76,0,.24,1) .2s,opacity .3s ease}' +
    '#pf-loader svg{position:absolute;left:0;top:100%;width:100%;height:300px;display:block}' +
    '#pf-loader path{fill:#080c16}' +
    '#pf-loader p{margin:0;color:#f8fafc;font:500 72px/1.1 system-ui,-apple-system,"Segoe UI",sans-serif;' +
    'opacity:0;transition:opacity 1s ease .2s;position:relative;z-index:1;white-space:nowrap}' +
    '#pf-loader.pf-in p{opacity:.75}' +
    '#pf-loader.pf-out{transform:translateY(-100dvh);pointer-events:none}' +
    '@media (max-width:640px){#pf-loader{padding:0 24px 20px}#pf-loader p{font-size:48px}}';
  (document.head || document.documentElement).appendChild(style);

  var w = window.innerWidth, h = window.innerHeight;
  var el = document.createElement('div');
  el.id = 'pf-loader';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<p>0 %</p><svg viewBox="0 0 ' + w + ' 300" preserveAspectRatio="none">' +
    '<path d="M0 0 L' + w + ' 0 Q' + (w / 2) + ' 300 0 0 Z"/></svg>';
  document.documentElement.appendChild(el);
  var pct = el.querySelector('p');
  var path = el.querySelector('path');
  requestAnimationFrame(function () { el.classList.add('pf-in'); });

  var start = performance.now(), done = false, loaded = document.readyState === 'complete';
  window.addEventListener('load', function () { loaded = true; });

  function finish() {
    if (done) return; done = true;
    pct.textContent = '100 %';
    if (reduced) {
      el.style.transition = 'opacity .25s ease';
      el.style.opacity = '0'; el.style.pointerEvents = 'none';
      setTimeout(function () { el.remove(); style.remove(); }, 300);
      return;
    }
    // tepi melengkung merata (curve exit template, delay .3 durasi .7)
    path.style.transition = 'd .7s cubic-bezier(.76,0,.24,1) .3s';
    path.setAttribute('d', 'M0 0 L' + w + ' 0 Q' + (w / 2) + ' 0 0 0 Z');
    el.classList.add('pf-out');
    setTimeout(function () { el.remove(); style.remove(); }, 1300);
  }

  if (reduced) {
    pct.textContent = '100 %';
    setTimeout(finish, loaded ? 300 : 900);
    setTimeout(finish, 1500);
    return;
  }

  // Persen naik 0->100 dalam 2,5 detik (ease lambat di tengah seperti
  // gsap slow(0.7,0.7)); bila halaman selesai lebih cepat dan sudah >=1,2
  // detik, percepat ke 100. Batas keras 2,8 detik: tidak pernah nyangkut.
  (function tick(now) {
    var t = (now - start) / 2500;
    if (t >= 1 || now - start >= 2800) { finish(); return; }
    var v = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    var shown = Math.min(95, Math.floor(v * 100 / 5) * 5);
    if (loaded && now - start >= 1200) shown = Math.max(shown, 95);
    if (shown !== tick.last) { tick.last = shown; pct.textContent = shown + ' %'; }
    if (loaded && now - start >= 1600) { finish(); return; }
    requestAnimationFrame(tick);
  })(start);
})();
