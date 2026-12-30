/* Keyboard 3D background (Three.js) — papan keycap 3D di belakang konten.
   Fallback aman: bila Three.js gagal dimuat, halaman tetap normal. */
(function () {
  'use strict';
  var canvas = document.getElementById('keyboard-bg');
  if (!canvas) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadThree(cb) {
    if (window.THREE) return cb();
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';
    s.onload = cb;
    s.onerror = function () { /* tanpa keyboard, halaman tetap jalan */ };
    document.head.appendChild(s);
  }

  loadThree(function () {
    try { init(); } catch (e) { /* diam saja */ }
  });

  function labelTexture(text, accent) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 128);
    if (accent) { g.addColorStop(0, '#155e75'); g.addColorStop(1, '#0e3a52'); }
    else { g.addColorStop(0, '#2a3a5f'); g.addColorStop(1, '#182642'); }
    x.fillStyle = g;
    x.beginPath();
    if (x.roundRect) x.roundRect(2, 2, 124, 124, 18); else x.rect(2, 2, 124, 124);
    x.fill();
    x.strokeStyle = accent ? 'rgba(56,224,216,.55)' : 'rgba(96,150,255,.28)';
    x.lineWidth = 3; x.stroke();
    x.fillStyle = accent ? '#cffafe' : '#e8f0ff';
    x.font = '700 ' + (text.length > 1 ? 34 : 52) + 'px Arial, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 64, 68);
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }

  function init() {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.4, 15.5);
    camera.lookAt(0, -1.2, 0);

    scene.add(new THREE.AmbientLight(0xbcd4ff, 1.25));
    var key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(5, 10, 6); scene.add(key);
    var glow = new THREE.PointLight(0x22d3ee, 60, 30);
    glow.position.set(-6, 3, 5); scene.add(glow);
    var glow2 = new THREE.PointLight(0x3b82f6, 45, 30);
    glow2.position.set(7, 2, 4); scene.add(glow2);

    var board = new THREE.Group();
    board.rotation.x = 1.02; /* ~58deg: muka keycap menghadap kamera, miring 32deg dari vertikal */
    board.position.set(0, -3.1, -1.5);
    scene.add(board);

    var rows = [
      '1234567890'.split(''),
      'QWERTYUIOP'.split(''),
      'ASDFGHJKL'.split(''),
      'ZXCVBNM'.split('')
    ];
    var accents = { W: 1, A: 1, S: 1, D: 1, Q: 1, E: 1 };
    var keys = [], byChar = {};
    var KW = 1.02, GAP = 0.14, STEP = KW + GAP;

    var base = new THREE.Mesh(
      new THREE.BoxGeometry(STEP * 10 + 0.7, 0.35, STEP * 5 + 0.7),
      new THREE.MeshStandardMaterial({ color: 0x14213d, roughness: 0.45, metalness: 0.55 })
    );
    base.position.y = -0.32;
    board.add(base);

    function addKey(label, cx, cz, w) {
      w = w || KW;
      var accent = !!accents[label] || label === 'SPACE';
      var sideMat = new THREE.MeshStandardMaterial({
        color: accent ? 0x1b6b82 : 0x22345a, roughness: 0.38, metalness: 0.35,
        emissive: 0x0891b2, emissiveIntensity: 0
      });
      var topMat = new THREE.MeshStandardMaterial({
        map: labelTexture(label === 'SPACE' ? '' : label, accent),
        roughness: 0.32, metalness: 0.25,
        emissive: 0x22d3ee, emissiveIntensity: 0
      });
      var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, KW),
        [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
      mesh.position.set(cx, 0, cz);
      board.add(mesh);
      var k = { mesh: mesh, mats: [sideMat, topMat], baseY: 0, press: 0, glowAmt: 0, x: cx, z: cz, wide: w > 3 };
      keys.push(k);
      if (label.length === 1) byChar[label] = k;
      return k;
    }

    rows.forEach(function (row, r) {
      var offset = (10 - row.length) * STEP / 2;
      row.forEach(function (ch, i) {
        addKey(ch, (i - 4.5) * STEP + offset, (r - 2) * STEP);
      });
    });
    addKey('SPACE', 0, 2 * STEP, STEP * 4.6);
    addKey('←', -STEP * 3.4, 2 * STEP, STEP * 1.5);
    addKey('→', STEP * 3.4, 2 * STEP, STEP * 1.5);

    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    var raycaster = new THREE.Raycaster();
    var plane = new THREE.Mesh(new THREE.PlaneGeometry(STEP * 11, STEP * 6),
      new THREE.MeshBasicMaterial({ visible: false }));
    plane.rotation.x = -Math.PI / 2;
    board.add(plane);
    var hoverPoint = null;

    function onMove(e) {
      var cx = e.touches ? e.touches[0].clientX : e.clientX;
      var cy = e.touches ? e.touches[0].clientY : e.clientY;
      mouse.tx = (cx / window.innerWidth) * 2 - 1;
      mouse.ty = (cy / window.innerHeight) * 2 - 1;
      raycaster.setFromCamera(new THREE.Vector2(mouse.tx, -mouse.ty), camera);
      var hit = raycaster.intersectObject(plane)[0];
      hoverPoint = hit ? board.worldToLocal(hit.point.clone()) : null;
    }
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('keydown', function (e) {
      var k = byChar[(e.key || '').toUpperCase()];
      if (k) k.press = 1;
      if (e.code === 'Space') keys.forEach(function (kk) { if (kk.wide) kk.press = 1; });
    });

    function resize() {
      var w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var s = w < 640 ? 0.58 : (w < 1024 ? 0.85 : 1.08);
      board.scale.setScalar(s);
      board.position.y = w < 640 ? -3.9 : -3.1;
      camera.updateProjectionMatrix();
      if (reduced) renderer.render(scene, camera);
    }
    window.addEventListener('resize', resize);
    resize();

    var running = true, raf = 0, t0 = performance.now();
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !reduced) { t0 = performance.now(); raf = requestAnimationFrame(frame); }
      else cancelAnimationFrame(raf);
    });

    function frame(now) {
      if (!running) return;
      var t = (now - t0) / 1000;
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;
      board.rotation.z = mouse.x * 0.07;
      board.rotation.x = 1.02 - mouse.y * 0.07 + Math.sin(t * 0.5) * 0.012;
      board.position.x = mouse.x * 0.55;
      board.position.y = (window.innerWidth < 640 ? -3.9 : -3.1) + Math.sin(t * 0.8) * 0.09; /* melayang */
      keys.forEach(function (k) {
        var target = 0;
        if (hoverPoint) {
          var d = Math.hypot(k.x - hoverPoint.x, k.z - hoverPoint.z);
          target = Math.max(0, 1 - d / 2.4);
        }
        k.glowAmt += (target - k.glowAmt) * 0.12;
        k.press *= 0.88;
        k.mesh.position.y = k.baseY + k.glowAmt * 0.13 - k.press * 0.16;
        var e = k.glowAmt * 0.55 + k.press * 0.9;
        k.mats[0].emissiveIntensity = e * 0.7;
        k.mats[1].emissiveIntensity = e;
      });
      renderer.render(scene, camera);
      if (!reduced) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
})();
