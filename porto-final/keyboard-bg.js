// Efek keyboard di belakang konten — vanilla canvas, ringan, tidak mengganggu UI.
(function () {
  var canvas = document.getElementById('keyboard-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var ROWS = [
    ['1','2','3','4','5','6','7','8','9','0'],
    ['Q','W','E','R','T','Y','U','I','O','P'],
    ['A','S','D','F','G','H','J','K','L'],
    ['Z','X','C','V','B','N','M']
  ];
  var keys = [], W = 0, H = 0, dpr = 1;
  var pointer = { x: -9999, y: -9999 };
  var pressed = {}; // label -> timestamp

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    keys = [];
    // Keyboard miring halus di area bawah layar, seperti dilihat dari atas-depan.
    var cols = 10;
    var kw = Math.min(W * 0.92 / cols, 92);          // lebar keycap
    var kh = kw * 0.82, gap = kw * 0.14;
    var totalW = cols * kw + (cols - 1) * gap;
    var startX = (W - totalW) / 2;
    var startY = H - ROWS.length * (kh + gap) - H * 0.04;
    for (var r = 0; r < ROWS.length; r++) {
      var row = ROWS[r];
      var rowW = row.length * kw + (row.length - 1) * gap;
      var ox = startX + (totalW - rowW) / 2 + r * kw * 0.18; // stagger khas keyboard
      for (var c = 0; c < row.length; c++) {
        keys.push({
          label: row[c],
          x: ox + c * (kw + gap),
          y: startY + r * (kh + gap),
          w: kw, h: kh, glow: 0
        });
      }
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var cx = k.x + k.w / 2, cy = k.y + k.h / 2;
      var dist = Math.hypot(pointer.x - cx, pointer.y - cy);
      var near = Math.max(0, 1 - dist / (k.w * 2.6));
      var isPressed = pressed[k.label] && now - pressed[k.label] < 420;
      var target = isPressed ? 1 : near * 0.75;
      k.glow += (target - k.glow) * 0.18;
      var g = k.glow;
      var lift = g * 3;                 // keycap terangkat halus saat aktif
      var depth = 5;                    // sisi bawah keycap (kesan 3D)

      // sisi/bayangan bawah
      roundRect(k.x, k.y + depth - lift, k.w, k.h, k.w * 0.16);
      ctx.fillStyle = 'rgba(10,16,32,' + (0.35 + g * 0.25) + ')';
      ctx.fill();
      // permukaan atas
      roundRect(k.x, k.y - lift, k.w, k.h, k.w * 0.16);
      var grad = ctx.createLinearGradient(k.x, k.y - lift, k.x, k.y - lift + k.h);
      grad.addColorStop(0, 'rgba(59,130,246,' + (0.07 + g * 0.30) + ')');
      grad.addColorStop(1, 'rgba(16,23,37,' + (0.28 + g * 0.25) + ')');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(96,165,250,' + (0.16 + g * 0.55) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
      // label huruf
      ctx.fillStyle = 'rgba(191,219,254,' + (0.30 + g * 0.65) + ')';
      ctx.font = '600 ' + Math.max(10, k.w * 0.30) + 'px Inter, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(k.label, cx, cy - lift);
    }
  }

  var raf = null;
  function loop(now) { draw(now || 0); raf = requestAnimationFrame(loop); }
  function start() { if (!raf) raf = requestAnimationFrame(loop); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  window.addEventListener('resize', function () { layout(); if (reduceMotion) draw(0); });
  window.addEventListener('pointermove', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  window.addEventListener('pointerdown', function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  window.addEventListener('keydown', function (e) {
    var label = (e.key || '').toUpperCase();
    if (label.length === 1) pressed[label] = performance.now();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else if (!reduceMotion) start();
  });

  layout();
  if (reduceMotion) draw(0); else start();
})();
