/* Keyboard 3D background — porting efek template Naresh-Khatri/3d-portfolio
   (src/components/keyboard/scene.ts + motion.ts + key-well.ts + input.ts)
   ke vanilla Three.js. Grid 6 kolom keycap warna brand + logo skill,
   case hitam rounded-well, kamera diagonal, reveal elastic + drop bounce,
   hover/ketik menekan keycap. Tabrakan mouse: keycap spring memantul +
   gelombang tetangga, papan terdorong spring, ElasticCursor magnetis
   (parameter template). Di belakang konten, pointer-events none.
   Fallback aman: bila Three.js gagal dimuat, halaman tetap normal. */
(function () {
  'use strict';
  var canvas = document.getElementById('keyboard-bg');
  if (!canvas) return;
  /* Kunci ukuran tampil canvas sejak awal (fixed, 100%): renderer yang
     datang belakangan tidak mengubah layout -> tidak menambah CLS */
  canvas.style.width = '100%'; canvas.style.height = '100%';
  canvas.style.display = 'block';
  /* Lebih transparan supaya teks di atasnya tetap terbaca jelas */
  canvas.style.opacity = '0.55';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadThree(cb) {
    if (window.THREE) return cb();
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';
    s.onload = cb;
    s.onerror = function () { /* tanpa keyboard, halaman tetap jalan */ };
    document.head.appendChild(s);
  }
  /* Optimasi PageSpeed desktop (TBT): Three.js TIDAK dimuat/di-init saat
     halaman pertama kali render. Tunggu window load, lalu idle, supaya
     unduh+parse+init WebGL tidak jadi long task di pengukuran awal.
     Loading screen tetap tampil/hilang normal; keyboard reveal mulai
     setelah init (start dihitung di init), jadi efeknya tetap sama,
     hanya mulai sesaat setelah halaman siap. */
  var booted = false;
  function boot() {
    if (booted) return; booted = true;
    cleanupBoot();
    loadThree(function () { try { init(); } catch (e) { /* diam saja */ } });
  }
  /* Putaran 2 PageSpeed: render loop Three.js adalah long task terbesar
     yang tersisa di desktop (TBT 8,1 dtk) karena jalan terus selama
     jendela pengukuran walau tidak ada yang menyentuh halaman. Keyboard
     ini background dekoratif: baru dimuat/di-init saat interaksi pertama
     (mouse gerak/klik/scroll/sentuh/ketik) atau 6 detik setelah load,
     mana yang duluan. Reveal tetap jalan penuh saat mulai. Elastic
     cursor ringan di bawah tetap responsif sejak awal. */
  var bootEvents = ['pointermove', 'pointerdown', 'scroll', 'touchstart', 'keydown'];
  var bootTimer = 0;
  function cleanupBoot() {
    bootEvents.forEach(function (ev) { window.removeEventListener(ev, boot); });
    clearTimeout(bootTimer);
  }
  bootEvents.forEach(function (ev) {
    window.addEventListener(ev, boot, { passive: true });
  });
  function armIdleBoot() { bootTimer = setTimeout(boot, 6000); }
  if (document.readyState === 'complete') armIdleBoot();
  else window.addEventListener('load', armIdleBoot, { once: true });

  /* Posisi mouse bersama: elastic cursor (sejak awal) + keyboard. */
  var mouse = { x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0, seen: false };

  /* Skill user (dari section Keahlian data lama) — urutan = layout keycap,
     6 per baris seperti template. color = warna plastik keycap (keyboardColor),
     icon = devicon CDN, label = fallback teks bila ikon gagal dimuat. */
  var DEV = 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/';
  var SKILLS = [
    { label: 'HTML',       color: '#f06529', icon: DEV + 'html5/html5-original.svg' },
    { label: 'CSS',        color: '#1b8fd5', icon: DEV + 'css3/css3-original.svg' },
    { label: 'JavaScript', color: '#ff9408', icon: DEV + 'javascript/javascript-original.svg' },
    { label: 'PHP',        color: '#6b72c9', icon: DEV + 'php/php-original.svg' },
    { label: 'Java',       color: '#ed8b00', icon: DEV + 'java/java-original.svg' },
    { label: 'SQL',        color: '#336791', icon: null },
    { label: 'MySQL',      color: '#00758f', icon: DEV + 'mysql/mysql-original.svg' },
    { label: 'Unity',      color: '#2b3440', icon: DEV + 'unity/unity-original.svg' },
    { label: 'Godot',      color: '#478cbf', icon: DEV + 'godot/godot-original.svg' },
    { label: 'C#',         color: '#7b2d8b', icon: DEV + 'csharp/csharp-original.svg' },
    { label: 'Android',    color: '#00a862', icon: DEV + 'android/android-original.svg' },
    { label: 'Git',        color: '#f05033', icon: DEV + 'git/git-original.svg' },
    { label: 'VS Code',    color: '#007acc', icon: DEV + 'vscode/vscode-original.svg' },
    { label: 'Android Studio', color: '#0f9d58', icon: DEV + 'androidstudio/androidstudio-original.svg' },
    { label: 'GitHub',     color: '#33373d', icon: DEV + 'github/github-original.svg' },
    { label: 'NetBeans',   color: '#1b6ac6', icon: null },
    { label: 'GDScript',   color: '#355570', icon: null },
    { label: 'Tailwind',   color: '#00bfd8', icon: DEV + 'tailwindcss/tailwindcss-original.svg' }
  ];
  var COLS = 6;
  /* Konstanta geometri template (scene.ts KIT), satuan lebar keycap */
  var PITCH = 1.04468, KEY_H = 0.7629, LOGO = 0.52;

  /* ---- easing ala GSAP template ---- */
  var Ease = {
    power1Out: function (t) { return 1 - (1 - t) * (1 - t); },
    easeInOut: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    elasticOut: function (a, p) {
      return function (t) {
        if (t === 0 || t === 1) return t;
        var s = p / (2 * Math.PI) * Math.asin(1 / a);
        return a * Math.pow(2, -10 * t) * Math.sin((t - s) * 2 * Math.PI / p) + 1;
      };
    },
    bounceOut: function (t) {
      var n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
      return n * (t -= 2.625 / d) * t + 0.984375;
    },
    backInOut: function (t) {
      var s = 1.70158 * 1.525;
      return t < 0.5
        ? (Math.pow(2 * t, 2) * ((s + 1) * 2 * t - s)) / 2
        : (Math.pow(2 * t - 2, 2) * ((s + 1) * (t * 2 - 2) + s) + 2) / 2;
    }
  };

  /* Elastic cursor: ringan, jalan sejak awal tanpa menunggu Three.js.
     Loop rAF hanya hidup ~1,7 dtk setelah mouse bergerak / saat spring
     lepas berjalan; diam total saat tidak ada interaksi. */
  function initCursor() {
  /* ---- ElasticCursor template, parameter persis ElasticCursor.tsx:
     blob 50px, free-roam tween elastic.out(1,0.5) 1.5s mengikuti
     kursor, vel=(target-pos)*1.2, squeeze getScale=min(dist/735,0.35)
     (width 50+scale*300, scaleX 1+scale, scaleY 1-2*scale, rotate
     atan2), dot 12px presisi di kursor. Menabrak link/tombol: blob
     membungkus target (padding 8, radius 12, ease 0.2, lead parallax
     0.12 maks 10px) dan target tertarik magnetis ke kursor (pull 0.35,
     maks 12px, ease 0.25); lepas = target spring balik elastic.out
     (1,0.35) 0.7s. pointer-events none; mati di HP & reduced-motion. */
  var blob = null, dot = null, bs = null;
  if (!reduced && window.matchMedia('(pointer:fine)').matches) {
    var baseCss = 'position:fixed;left:0;top:0;pointer-events:none;opacity:0;';
    blob = document.createElement('div');
    blob.setAttribute('aria-hidden', 'true');
    blob.style.cssText = baseCss + 'width:50px;height:50px;box-sizing:border-box;' +
      'background:rgba(59,130,246,.07);' +
      'border:2px solid rgba(125,211,252,.85);border-radius:50%;z-index:9999;' +
      'will-change:transform,width,height;';
    dot = document.createElement('div');
    dot.setAttribute('aria-hidden', 'true');
    dot.style.cssText = baseCss + 'width:12px;height:12px;border-radius:50%;z-index:10000;' +
      'background:rgba(125,211,252,.9);';
    document.body.appendChild(blob); document.body.appendChild(dot);
    bs = { posX: innerWidth / 2, posY: innerHeight / 2, fromX: 0, fromY: 0,
      toX: innerWidth / 2, toY: innerHeight / 2, tweenAt: 0,
      jx: innerWidth / 2, jy: innerHeight / 2, w: 50, h: 50, r: 25,
      wrap: null, base: null, offX: 0, offY: 0, release: null, hidden: false };
    document.addEventListener('pointerover', function (e) {
      bs.hidden = !!(e.target.closest &&
        e.target.closest('input,textarea,select,[contenteditable]'));
      var t = e.target.closest && e.target.closest('a,button,[role=button]');
      if (t === bs.wrap) return;
      releaseTarget();
      if (t && !bs.hidden) {
        var r = t.getBoundingClientRect();
        /* kartu/elemen besar tidak dibungkus penuh: blob hanya untuk
           tombol/tautan kecil, supaya tidak jadi persegi raksasa */
        if (r.width > 320 || r.height > 120) return;
        bs.wrap = t;
        bs.base = { w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
        bs.offX = 0; bs.offY = 0;
        bs.jx = bs.posX; bs.jy = bs.posY; /* morph mulai dari posisi kursor */
        t.style.willChange = 'transform';
      }
    }, { passive: true });
    window.addEventListener('scroll', function () {
      if (!bs.wrap || !bs.base) return;
      var r = bs.wrap.getBoundingClientRect();
      bs.base.w = r.width; bs.base.h = r.height;
      bs.base.cx = r.left - bs.offX + r.width / 2;
      bs.base.cy = r.top - bs.offY + r.height / 2;
    }, { passive: true });
    window.addEventListener('blur', releaseTarget);
  }
  function releaseTarget() {
    if (!bs || !bs.wrap) return;
    var el = bs.wrap;
    bs.release = { el: el, fromX: bs.offX, fromY: bs.offY, at: performance.now() };
    bs.wrap = null; bs.base = null; bs.offX = 0; bs.offY = 0;
  }
  var clampN = function (v, m) { return Math.max(-m, Math.min(m, v)); };
  /* tulis ukuran blob hanya bila berubah >=1px: width/height/radius
     memicu layout, transform tidak */
  function blobSize() {
    var w = Math.round(bs.w), h = Math.round(bs.h), r = Math.round(bs.r);
    if (bs._w !== w) { bs._w = w; blob.style.width = w + 'px'; }
    if (bs._h !== h) { bs._h = h; blob.style.height = h + 'px'; }
    if (bs._r !== r) { bs._r = r; blob.style.borderRadius = r + 'px'; }
  }
  function updateBlob(now) {
    if (!blob || !mouse.seen) return;
    /* tween elastic free-roam, restart tiap kursor bergerak (gsap.to) */
    if (bs.toX !== mouse.px || bs.toY !== mouse.py) {
      bs.fromX = bs.posX; bs.fromY = bs.posY;
      bs.toX = mouse.px; bs.toY = mouse.py; bs.tweenAt = now;
    }
    var tt = Math.min((now - bs.tweenAt) / 1500, 1);
    var te = Ease.elasticOut(1, 0.5)(tt);
    bs.posX = bs.fromX + (bs.toX - bs.fromX) * te;
    bs.posY = bs.fromY + (bs.toY - bs.fromY) * te;
    var velX = (bs.toX - bs.posX) * 1.2, velY = (bs.toY - bs.posY) * 1.2;
    /* target lepas: spring balik elastic.out(1,0.35) 0.7s */
    if (bs.release) {
      var rt = Math.min((now - bs.release.at) / 700, 1);
      var re = Ease.elasticOut(1, 0.35)(rt);
      var el = bs.release.el;
      if (rt >= 1) { el.style.transform = ''; el.style.willChange = ''; bs.release = null; }
      else el.style.transform = 'translate(' + bs.release.fromX * (1 - re) +
        'px,' + bs.release.fromY * (1 - re) + 'px)';
    }
    dot.style.transform = 'translate(' + (mouse.px - 6) + 'px,' + (mouse.py - 6) + 'px)';
    var op = bs.hidden ? '0' : (bs.wrap ? '0.85' : '0.75');
    if (bs.wrap && bs.base && document.contains(bs.wrap)) {
      /* magnetis: target tertarik ke kursor, blob membungkusnya */
      var b = bs.base;
      bs.offX += (clampN((mouse.px - b.cx) * 0.35, 12) - bs.offX) * 0.25;
      bs.offY += (clampN((mouse.py - b.cy) * 0.35, 12) - bs.offY) * 0.25;
      bs.wrap.style.transform = 'translate(' + bs.offX + 'px,' + bs.offY + 'px)';
      var tx = b.cx + bs.offX + clampN((mouse.px - b.cx) * 0.12, 10);
      var ty = b.cy + bs.offY + clampN((mouse.py - b.cy) * 0.12, 10);
      bs.jx += (tx - bs.jx) * 0.2; bs.jy += (ty - bs.jy) * 0.2;
      bs.w += (Math.min(b.w + 16, 336) - bs.w) * 0.2;
      bs.h += (Math.min(b.h + 16, 136) - bs.h) * 0.2;
      bs.r += (12 - bs.r) * 0.2;
      blob.style.opacity = op; dot.style.opacity = '0';
      blobSize();
      blob.style.transform = 'translate(' + (bs.jx - bs.w / 2) + 'px,' +
        (bs.jy - bs.h / 2) + 'px)';
    } else {
      if (bs.wrap) releaseTarget();
      var scale = Math.min(Math.hypot(velX, velY) / 735, 0.35);
      bs.jx = bs.posX; bs.jy = bs.posY;
      bs.w += (50 + scale * 300 - bs.w) * 0.4;
      bs.h += (50 - bs.h) * 0.4; bs.r += (25 - bs.r) * 0.4;
      blob.style.opacity = op; dot.style.opacity = op;
      blobSize();
      blob.style.transform = 'translate(' + (bs.posX - bs.w / 2) + 'px,' +
        (bs.posY - bs.h / 2) + 'px) rotate(' + Math.atan2(velY, velX) +
        'rad) scale(' + (1 + scale) + ',' + (1 - scale * 2) + ')';
    }
  }

    var cursorRaf = 0, cursorUntil = 0;
    function cursorLoop(now) {
      cursorRaf = 0;
      updateBlob(now);
      if (now < cursorUntil || (bs && bs.release))
        cursorRaf = requestAnimationFrame(cursorLoop);
    }
    function wakeCursor() {
      if (!blob) return;
      cursorUntil = performance.now() + 1700;
      if (!cursorRaf) cursorRaf = requestAnimationFrame(cursorLoop);
    }
    window.addEventListener('pointermove', function (e) {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.px = e.clientX; mouse.py = e.clientY; mouse.seen = true;
      wakeCursor();
    }, { passive: true });
    document.addEventListener('pointerover', wakeCursor, { passive: true });
  }
  initCursor();

  /* ---- loft kontur membulat (porting key-well.ts roundedContour) ---- */
  function contour(hw, hd, r, y, seg) {
    var pts = [];
    for (var c = 0; c < 4; c++) {
      var cx = (c === 0 || c === 3 ? 1 : -1) * (hw - r);
      var cz = (c < 2 ? 1 : -1) * (hd - r);
      for (var i = 0; i <= seg; i++) {
        var th = c * Math.PI / 2 + i / seg * Math.PI / 2;
        pts.push([cx + Math.cos(th) * r, y, cz + Math.sin(th) * r]);
      }
    }
    return pts;
  }
  function loft(profiles, seg, capTop, capBottom) {
    var rings = profiles.map(function (p) { return contour(p[0], p[1], p[2], p[3], seg); });
    var n = rings[0].length, pos = [], idx = [];
    rings.forEach(function (ring) { ring.forEach(function (v) { pos.push(v[0], v[1], v[2]); }); });
    for (var l = 0; l < rings.length - 1; l++)
      for (var i = 0; i < n; i++) {
        var a = l * n + i, b = l * n + (i + 1) % n, c2 = (l + 1) * n + (i + 1) % n, d = (l + 1) * n + i;
        idx.push(a, d, b, b, d, c2);
      }
    function cap(ringIdx, flip) {
      var ci = pos.length / 3;
      pos.push(0, profiles[ringIdx][3], 0);
      for (var i = 0; i < n; i++) {
        var a = ringIdx * n + i, b = ringIdx * n + (i + 1) % n;
        if (flip) idx.push(ci, b, a); else idx.push(ci, a, b);
      }
    }
    if (capTop) cap(rings.length - 1, false);
    if (capBottom) cap(0, true);
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  /* Keycap tapered membulat seperti model keycaps.glb template:
     skirt lebar di bawah, muka lebih kecil, tepi membulat. */
  function keycapGeometry(w) {
    var hw = w / 2;
    return loft([
      [hw - 0.03, 0.47, 0.09, 0],
      [hw, 0.50, 0.10, 0.07],
      [hw, 0.50, 0.10, 0.30],
      [hw - 0.055, 0.445, 0.09, 0.55],
      [hw - 0.085, 0.415, 0.085, KEY_H - 0.10],
      [hw - 0.095, 0.405, 0.08, KEY_H - 0.06]
    ], 6, true, true);
  }

  function init() {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true,
      antialias: true, powerPreference: 'low-power', stencil: false });
    /* pixelRatio maks 1.25 (desktop PageSpeed: canvas full-screen di
       DPR 1.5 = piksel 44% lebih banyak untuk background buram di
       belakang konten; 1.25 tidak terlihat bedanya) */
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.shadowMap.enabled = true;
    /* PCF biasa + map 512: PCFSoft 1024 mahal di GPU/software render,
       bayangan papan di background tetap terbaca sama */
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.LinearToneMapping;   /* template: linear, exposure 0.84 */
    renderer.toneMappingExposure = 0.92;
    var scene = new THREE.Scene();
    /* Kamera template: position [-9, 9.6, 9], target [0, 0.6, 0], fov 36 */
    var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(-9, 9.6, 9);
    camera.lookAt(0, 0.6, 0);

    /* Pencahayaan template: key light 2.8 dari [-6,8,-3] + shadow, fill 0.12 [4,6,6] */
    var keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(-6, 8, -3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.left = -7; keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 7; keyLight.shadow.camera.bottom = -7;
    scene.add(keyLight);
    var fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(4, 6, 6); scene.add(fill);
    scene.add(new THREE.AmbientLight(0xdfe8ff, 0.55));

    var rows = Math.ceil(SKILLS.length / COLS);
    var keysW = (COLS - 1) * PITCH + 1, keysD = (rows + 1 - 1) * PITCH + 1; /* +1 baris spasi */
    var outerX = keysW / 2 + 0.55, outerZ = keysD / 2 + 0.55;

    var board = new THREE.Group();       /* placement (pose per section) */
    var reveal = new THREE.Group();      /* reveal scale elastic */
    var spin = new THREE.Group();        /* rotasi dasar template */
    board.add(reveal); reveal.add(spin); scene.add(board);
    /* sectionRotation template: Euler(0.12, ~-15deg, 0.12) */
    spin.rotation.set(0.119863065, -Math.PI / 12, 0.119863065);

    /* Case + well (profil key-well.ts), material template */
    var caseMat = new THREE.MeshStandardMaterial({ color: 0x171819, roughness: 0.64 });
    var opening = { hw: keysW / 2 + 0.07, hd: keysD / 2 + 0.07 };
    var caseMesh = new THREE.Mesh(loft([
      [outerX - 0.08, outerZ - 0.08, 0.26, 0],
      [outerX, outerZ, 0.34, 0.08],
      [outerX, outerZ, 0.34, 0.65],
      [outerX - 0.018, outerZ - 0.018, 0.322, 0.73],
      [outerX - 0.055, outerZ - 0.055, 0.285, 0.77],
      [opening.hw + 0.025, opening.hd + 0.025, 0.145, 0.77],
      [opening.hw, opening.hd, 0.12, 0.745],
      [opening.hw, opening.hd, 0.12, 0.60]
    ], 10, false, true), caseMat);
    caseMesh.castShadow = caseMesh.receiveShadow = true;
    spin.add(caseMesh);
    /* Recessed switch plate #101213 roughness 0.82 di y 0.6 */
    var plate = new THREE.Mesh(loft([
      [opening.hw, opening.hd, 0.12, 0.60], [opening.hw, opening.hd, 0.12, 0.60]
    ], 10, true, false),
      new THREE.MeshStandardMaterial({ color: 0x101213, roughness: 0.82 }));
    plate.receiveShadow = true;
    spin.add(plate);

    /* Logo putih di muka keycap (template: plane 0.52 di atas cap) */
    function logoTexture(skill) {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var x = c.getContext('2d');
      var tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 2;
      function drawText() {
        x.clearRect(0, 0, 128, 128);
        x.fillStyle = 'rgba(255,255,255,0.95)';
        var words = skill.label.split(' ');
        var size = words.length > 1 ? 26 : (skill.label.length > 6 ? 28 : 42);
        x.font = '800 ' + size + 'px Arial, sans-serif';
        x.textAlign = 'center'; x.textBaseline = 'middle';
        words.forEach(function (w, i) {
          x.fillText(w, 64, 64 + (i - (words.length - 1) / 2) * (size + 4));
        });
        tex.needsUpdate = true;
      }
      drawText();
      if (skill.icon) {
        var img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function () {
          x.clearRect(0, 0, 128, 128);
          var s = Math.min(100 / img.width, 100 / img.height);
          x.drawImage(img, (128 - img.width * s) / 2, (128 - img.height * s) / 2,
            img.width * s, img.height * s);
          x.globalCompositeOperation = 'source-in';   /* siluet putih seperti logo template */
          x.fillStyle = 'rgba(255,255,255,0.96)';
          x.fillRect(0, 0, 128, 128);
          x.globalCompositeOperation = 'source-over';
          tex.needsUpdate = true;
        };
        img.onerror = drawText;
        img.src = skill.icon;
      }
      return tex;
    }

    var capGeo = keycapGeometry(1);
    var logoGeo = new THREE.PlaneGeometry(LOGO, LOGO); /* dipakai bersama */
    var wideGeo = {}; /* cache geometri keycap lebar (1.4 / 3.1) */
    var keys = [], capMeshes = [];
    function addKey(skill, cx, cz, w, col, row) {
      var slot = new THREE.Group();
      slot.position.set(cx, 1.21117 - KEY_H / 2, cz);  /* keyY template */
      var motion = new THREE.Group(); slot.add(motion); spin.add(slot);
      /* MeshStandard (bukan Physical/clearcoat): shader jauh lebih
         ringan untuk 21 keycap, tampilan plastiknya nyaris sama */
      var mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(skill.color), roughness: 0.34,
        emissive: new THREE.Color(skill.color), emissiveIntensity: 0
      });
      var cap = new THREE.Mesh(w ? (wideGeo[w] || (wideGeo[w] = keycapGeometry(w))) : capGeo, mat);
      cap.castShadow = cap.receiveShadow = true;
      motion.add(cap);
      if (skill.label) {
        var logo = new THREE.Mesh(
          logoGeo,
          new THREE.MeshStandardMaterial({
            map: logoTexture(skill), transparent: true, roughness: 0.6,
            depthWrite: false
          }));
        logo.rotation.x = -Math.PI / 2;
        logo.position.y = KEY_H - 0.055;
        motion.add(logo);
      }
      var k = { slot: slot, motion: motion, cap: cap, mat: mat, skill: skill,
        pressAmt: 0, pressTarget: 0, pressVel: 0, waveAmt: 0, waveVel: 0,
        col: col, row: row, revealY: 0, visibleAt: 0, dropAt: 0 };
      cap.userData.key = k;
      keys.push(k); capMeshes.push(cap);
      return k;
    }
    SKILLS.forEach(function (skill, i) {
      addKey(skill,
        (i % COLS - (COLS - 1) / 2) * PITCH,
        (Math.floor(i / COLS) - rows / 2) * PITCH, 0, i % COLS, Math.floor(i / COLS));
    });
    /* Baris bawah: spasi lebar di tengah + dua keycap aksen */
    var spaceZ = (rows - rows / 2) * PITCH;
    addKey({ label: '', color: '#22262b' }, -2.3 * PITCH, spaceZ, 1.4, 0.5, rows);
    var spaceKey = addKey({ label: '', color: '#171819' }, 0, spaceZ, 3.1, 2.5, rows);
    addKey({ label: '', color: '#22262b' }, 2.3 * PITCH, spaceZ, 1.4, 4.5, rows);

    /* ---- input: hover mouse = tekan, ketik fisik = tekan (input.ts) ---- */
    var PHYSICAL = ['QWERTY', 'ASDFGH', 'ZXCVBN']; /* bottom-aligned 3 baris */
    var byCode = {};
    SKILLS.forEach(function (s, i) {
      var row = PHYSICAL[Math.floor(i / COLS)];
      if (row) byCode['Key' + row[i % COLS]] = keys[i];
    });
    var held = {}, heldKeys = new Set();
    /* Tabrakan: keycap yang kena memberi impuls gelombang ke tetangga
       (jarak grid 1 = kuat, diagonal = lemah), tetangga spring balik. */
    function waveFrom(k, strength) {
      if (reduced || !k) return;
      keys.forEach(function (n) {
        if (n === k) return;
        var d = Math.hypot(n.col - k.col, n.row - k.row);
        if (d <= 1.5) n.waveVel += strength * 3.6 * (d <= 1.01 ? 1 : 0.45);
      });
    }
    function setPressed(k, down, strength) {
      if (!k) return;
      var was = k.pressTarget;
      k.pressTarget = down ? 1 : 0;
      if (down && !was) waveFrom(k, strength || 2.2);
    }
    window.addEventListener('keydown', function (e) {
      if (e.target && e.target.closest &&
          e.target.closest("input, textarea, select, [contenteditable]")) return;
      var k = e.code === 'Space' ? spaceKey : byCode[e.code];
      if (k && !held[e.code]) { held[e.code] = k; heldKeys.add(k); setPressed(k, true); }
    });
    window.addEventListener('keyup', function (e) {
      if (held[e.code]) { setPressed(held[e.code], false); heldKeys.delete(held[e.code]); delete held[e.code]; }
    });
    window.addEventListener('blur', function () {
      Object.keys(held).forEach(function (c) { setPressed(held[c], false); });
      held = {}; heldKeys.clear(); setPressed(hoverKey, false); hoverKey = null;
    });

    var raycaster = new THREE.Raycaster();
    var hoverKey = null; /* mouse bersama di atas */
    /* Spring dorongan papan: mouse cepat menabrak papan -> papan
       terdorong + berputar sesaat, lalu spring kembali halus. */
    var push = { x: 0, y: 0, rz: 0, rx: 0, vx: 0, vy: 0, vrz: 0, vrx: 0 };
    var lastPtr = null;
    function boardImpulse(vx, vy, scale) {
      if (reduced) return;
      var cap = function (v, m) { return Math.max(-m, Math.min(m, v)); };
      push.vx += cap(vx * 0.0009 * scale, 4.5);
      push.vy += cap(-vy * 0.0007 * scale, 3.4);
      push.vrz += cap(-vx * 0.00035 * scale, 1.2);
      push.vrx += cap(vy * 0.0003 * scale, 1.0);
    }
    var ndc = new THREE.Vector2(); /* dipakai ulang, tanpa alokasi per event */
    function pointerHit(e) {
      ndc.set((e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1));
      raycaster.setFromCamera(ndc, camera);
      var hit = raycaster.intersectObjects(capMeshes, false)[0];
      var onBoard = !!hit || raycaster.intersectObject(caseMesh).length > 0;
      return { key: hit ? hit.object.userData.key : null, onBoard: onBoard };
    }
    window.addEventListener('pointermove', function (e) {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.px = e.clientX; mouse.py = e.clientY; mouse.seen = true;
      var now = performance.now(), vx = 0, vy = 0, speed = 0;
      if (lastPtr && now > lastPtr.t) {
        var dt = (now - lastPtr.t) / 1000;
        vx = (e.clientX - lastPtr.x) / dt; vy = (e.clientY - lastPtr.y) / dt;
        speed = Math.hypot(vx, vy);
      }
      lastPtr = { x: e.clientX, y: e.clientY, t: now };
      /* mouse hover & geser jari sama-sama menekan keycap (template:
         hover mouse = press; sentuhan diperluas untuk HP) */
      var hit = pointerHit(e), k = hit.key;
      if (k !== hoverKey) {
        if (hoverKey && !heldKeys.has(hoverKey)) setPressed(hoverKey, false);
        hoverKey = k;
        if (hoverKey) {
          /* tabrakan makin keras bila kursor datang makin cepat */
          setPressed(hoverKey, true, 2.2 + Math.min(speed / 900, 3.2));
          if (speed > 500) boardImpulse(vx, vy, 0.55);
        }
      } else if (hit.onBoard && speed > 1400) {
        boardImpulse(vx, vy, 1);
      }
    }, { passive: true });
    window.addEventListener('pointerdown', function (e) {
      var hit = pointerHit(e);
      if (hit.key) {
        hoverKey = hit.key;
        setPressed(hit.key, true, 3.4);
        boardImpulse(0, 260, 0.7);
      }
    }, { passive: true });
    ['pointerup','pointercancel'].forEach(function (ev) {
      window.addEventListener(ev, function (e) {
        if (e.pointerType === 'mouse') return;
        if (hoverKey && !heldKeys.has(hoverKey)) setPressed(hoverKey, false);
        hoverKey = null;
      }, { passive: true });
    });

    /* ---- pose per section scroll (motion.ts), disesuaikan untuk background ---- */
    /* Pose diturunkan + diperkecil (2026-12-30): papan lama menutupi
       ujung kanan teks deskripsi hero sehingga terlihat hilang. Sekarang
       keyboard duduk di sepertiga bawah layar, di belakang/bawah teks. */
    var POSES = {
      hero:     { x: 3.0,  y: -4.7, s: 0.66, yaw: 0 },
      skills:   { x: 0,    y: -4.5, s: 0.84, yaw: Math.PI / 12 },
      projects: { x: -3.0, y: -4.5, s: 0.76, yaw: Math.PI / 6 },
      contact:  { x: 3.1,  y: -4.8, s: 0.62, yaw: -Math.PI / 12 }
    };
    var pose = { x: POSES.hero.x, y: POSES.hero.y, s: POSES.hero.s, yaw: 0 };
    var poseFrom = null, poseTo = POSES.hero, poseStart = 0, section = 'hero';
    var sectionEls = [['skills', 0.5], ['projects', 0.7], ['contact', 0.3]]
      .map(function (pair) { return [pair[0], pair[1], document.getElementById(pair[0])]; });
    var syncQueued = false;
    function syncSection() {
      if (syncQueued) return; /* maks sekali per frame, bukan per event scroll */
      syncQueued = true;
      requestAnimationFrame(function () { syncQueued = false; syncSectionNow(); });
    }
    function syncSectionNow() {
      var next = 'hero';
      sectionEls.forEach(function (pair) {
        var el = pair[2];
        if (el && el.getBoundingClientRect().top <= window.innerHeight * pair[1]) next = pair[0];
      });
      if (next !== section) {
        section = next;
        poseFrom = { x: pose.x, y: pose.y, s: pose.s, yaw: pose.yaw };
        poseTo = POSES[next]; poseStart = performance.now();
      }
    }
    window.addEventListener('scroll', syncSection, { passive: true });

    var fitScale = 1;
    function resize() {
      var w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      /* template: fit = min(1, w/h * 1.05); HP diperkecil ekstra */
      fitScale = Math.min(1, w / h * 1.05) * (w < 640 ? 0.82 : 1);
      camera.updateProjectionMatrix();
      if (reduced) { applyFrame(performance.now(), true); }
    }
    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 120);
    });

    /* ---- reveal template: scale elastic 1.5s; keycap muncul stagger 70ms
       setelah 900ms, jatuh dari +0.506 bounce.out 0.5s ---- */
    var start = performance.now();
    keys.forEach(function (k, i) {
      k.visibleAt = 0.9 + i * 0.07;
      k.dropAt = 1.0 + i * 0.07;
      k.motion.visible = false;
    });
    if (reduced) keys.forEach(function (k) { k.motion.visible = true; });

    var running = true, raf = 0;
    /* Batas FPS: render penuh saat ada interaksi/reveal, 30fps saat idle
       (float/sway tetap halus di 30fps, beban main thread separuh) */
    var lastActive = performance.now(), lastRender = 0;
    function markActive() { lastActive = performance.now(); }
    window.addEventListener('pointermove', markActive, { passive: true });
    window.addEventListener('pointerdown', markActive, { passive: true });
    window.addEventListener('keydown', markActive);
    window.addEventListener('scroll', markActive, { passive: true });
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !reduced) raf = requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    });

    var lastNow = 0;
    function applyFrame(now, instant) {
      var t = (now - start) / 1000;
      var fdt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 1 / 60;
      lastNow = now;
      /* spring dorongan papan (kaku sedang, redaman ringan = memantul) */
      if (!reduced && !instant) {
        var pk = 90, pc = 7.5;
        push.vx += (-pk * push.x - pc * push.vx) * fdt; push.x += push.vx * fdt;
        push.vy += (-pk * push.y - pc * push.vy) * fdt; push.y += push.vy * fdt;
        push.vrz += (-pk * push.rz - pc * push.vrz) * fdt; push.rz += push.vrz * fdt;
        push.vrx += (-pk * push.rx - pc * push.vrx) * fdt; push.rx += push.vrx * fdt;
        /* clamp dorongan papan: tidak pernah terlempar jauh / NaN */
        ['x','y','rz','rx'].forEach(function (f) {
          if (!isFinite(push[f])) push[f] = 0;
          push[f] = Math.max(-0.9, Math.min(0.9, push[f]));
        });
        ['vx','vy','vrz','vrx'].forEach(function (f) {
          if (!isFinite(push[f])) push[f] = 0;
          push[f] = Math.max(-6, Math.min(6, push[f]));
        });
      }
      /* reveal scale */
      var rs = reduced ? 1 : Ease.elasticOut(1, 0.6)(Math.min(t / 1.5, 1));
      reveal.scale.setScalar(Math.max(rs, 0.001));
      /* pose tween 1s power1.out */
      if (poseFrom && !instant) {
        var pt = Math.min((now - poseStart) / 1000, 1), pe = Ease.power1Out(pt);
        ['x', 'y', 's', 'yaw'].forEach(function (f) {
          pose[f] = poseFrom[f] + (poseTo[f] - poseFrom[f]) * pe;
        });
        if (pt >= 1) poseFrom = null;
      } else if (instant) {
        pose.x = poseTo.x; pose.y = poseTo.y; pose.s = poseTo.s; pose.yaw = poseTo.yaw;
      }
      /* float halus + osilasi yaw lambat (hero spin template diperlembut
         untuk background: yoyo 10s back.inOut, amplitudo kecil) */
      var floatY = reduced ? 0 : Math.sin(t * 0.8) * 0.09;
      var sway = reduced ? 0 : Ease.backInOut((t % 20) / 20 < 0.5 ? (t % 20) / 10 : 2 - (t % 20) / 10) * 0.16 - 0.08;
      /* parallax mouse: papan bergeser + berputar mengikuti kursor,
         lerp lembut; reduced-motion = diam */
      if (reduced) { mouse.x = 0; mouse.y = 0; }
      else {
        mouse.x += (mouse.tx - mouse.x) * 0.06;
        mouse.y += (mouse.ty - mouse.y) * 0.06;
      }
      board.position.set(pose.x + mouse.x * 0.55 + push.x,
        pose.y + floatY - mouse.y * 0.32 + push.y, 0);
      board.scale.setScalar(pose.s * fitScale);
      spin.rotation.y = -Math.PI / 12 + pose.yaw + sway + mouse.x * 0.22;
      spin.rotation.x = 0.119863065 - mouse.y * 0.12 + push.rx;
      spin.rotation.z = mouse.x * -0.03 + push.rz;

      /* reveal tidak boleh meninggalkan keycap tersembunyi: bila user
         langsung scroll keluar hero, reveal dianggap selesai */
      var revealT = section === 'hero' ? t : Math.max(t, 3);
      keys.forEach(function (k) {
        if (!reduced) {
          k.motion.visible = revealT >= k.visibleAt;
          var rt = (revealT - k.dropAt) / 0.5;
          k.revealY = rt <= 0 ? 0.506 : rt >= 1 ? 0 : 0.506 * (1 - Ease.bounceOut(rt));
        }
        /* tekan spring: travel -keyHeight*0.6 + emissive brand 0.7
           (template 0.1s easeInOut); spring membuat keycap memantul
           balik melewati posisi diam saat kursor pergi. Gelombang
           tetangga = spring terpisah yang meluruh. */
        if (reduced) { k.pressAmt = k.pressTarget; k.waveAmt = 0; }
        else if (!instant) {
          /* substep <=1/120 dtk: spring selalu stabil, tidak meledak.
             (Bug lama: dt reveal yang terus membesar dipakai spring
             -> pressAmt/waveAmt NaN -> posisi NaN -> keycap hilang.) */
          var steps = Math.max(1, Math.ceil(fdt / (1 / 120)));
          var h = fdt / steps;
          for (var si = 0; si < steps; si++) {
            k.pressVel += (420 * (k.pressTarget - k.pressAmt) - 26 * k.pressVel) * h;
            k.pressAmt += k.pressVel * h;
            k.waveVel += (-300 * k.waveAmt - 13 * k.waveVel) * h;
            k.waveAmt += k.waveVel * h;
          }
          /* clamp + pulihkan bila NaN: selalu kembali ke posisi diam */
          if (!isFinite(k.pressAmt) || !isFinite(k.pressVel)) { k.pressAmt = k.pressTarget; k.pressVel = 0; }
          if (!isFinite(k.waveAmt) || !isFinite(k.waveVel)) { k.waveAmt = 0; k.waveVel = 0; }
          k.pressAmt = Math.max(-0.35, Math.min(1.2, k.pressAmt));
          k.pressVel = Math.max(-30, Math.min(30, k.pressVel));
          k.waveAmt = Math.max(-0.25, Math.min(0.55, k.waveAmt));
          k.waveVel = Math.max(-30, Math.min(30, k.waveVel));
          /* diam persis: sisa getaran kecil dipadamkan */
          if (!k.pressTarget && Math.abs(k.pressAmt) < 0.001 && Math.abs(k.pressVel) < 0.01) { k.pressAmt = 0; k.pressVel = 0; }
          if (Math.abs(k.waveAmt) < 0.001 && Math.abs(k.waveVel) < 0.01) { k.waveAmt = 0; k.waveVel = 0; }
        }
        var e = Math.max(-0.3, Math.min(1.15, k.pressAmt));
        var yOff = k.revealY - e * KEY_H * 0.6 -
          Math.max(-0.2, Math.min(0.5, k.waveAmt)) * KEY_H * 0.22;
        /* lantai keras: keycap tidak pernah tenggelam melewati plate,
           langit-langit: tidak terlempar ke atas */
        k.motion.position.y = Math.max(-0.55, Math.min(0.72, yOff));
        k.mat.emissiveIntensity = Math.max(0, Math.min(1, k.pressAmt)) * 0.7;
      });
      renderer.render(scene, camera);
    }
    function frame(now) {
      if (!running) return;
      if (!reduced) raf = requestAnimationFrame(frame);
      var active = now - lastActive < 1500 || now - start < 4500 || !!poseFrom;
      if (!active && now - lastRender < 33) return; /* idle: maks ~30fps */
      lastRender = now;
      applyFrame(now, false);
    }
    resize();
    syncSection();
    if (reduced) { pose.s = poseTo.s; applyFrame(performance.now(), true); }
    else raf = requestAnimationFrame(frame);
  }
})();
