/* Keyboard 3D background — porting efek template Naresh-Khatri/3d-portfolio
   (src/components/keyboard/scene.ts + motion.ts + key-well.ts + input.ts)
   ke vanilla Three.js. Grid 6 kolom keycap warna brand + logo skill,
   case hitam rounded-well, kamera diagonal, reveal elastic + drop bounce,
   hover/ketik menekan keycap. Di belakang konten, pointer-events none.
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
  loadThree(function () { try { init(); } catch (e) { /* diam saja */ } });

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
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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
    keyLight.shadow.mapSize.set(1024, 1024);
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
      var c = document.createElement('canvas'); c.width = c.height = 256;
      var x = c.getContext('2d');
      var tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      function drawText() {
        x.clearRect(0, 0, 256, 256);
        x.fillStyle = 'rgba(255,255,255,0.95)';
        var words = skill.label.split(' ');
        var size = words.length > 1 ? 52 : (skill.label.length > 6 ? 56 : 84);
        x.font = '800 ' + size + 'px Arial, sans-serif';
        x.textAlign = 'center'; x.textBaseline = 'middle';
        words.forEach(function (w, i) {
          x.fillText(w, 128, 128 + (i - (words.length - 1) / 2) * (size + 8));
        });
        tex.needsUpdate = true;
      }
      drawText();
      if (skill.icon) {
        var img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function () {
          x.clearRect(0, 0, 256, 256);
          var s = Math.min(200 / img.width, 200 / img.height);
          x.drawImage(img, (256 - img.width * s) / 2, (256 - img.height * s) / 2,
            img.width * s, img.height * s);
          x.globalCompositeOperation = 'source-in';   /* siluet putih seperti logo template */
          x.fillStyle = 'rgba(255,255,255,0.96)';
          x.fillRect(0, 0, 256, 256);
          x.globalCompositeOperation = 'source-over';
          tex.needsUpdate = true;
        };
        img.onerror = drawText;
        img.src = skill.icon;
      }
      return tex;
    }

    var capGeo = keycapGeometry(1);
    var keys = [];
    function addKey(skill, cx, cz, w) {
      var slot = new THREE.Group();
      slot.position.set(cx, 1.21117 - KEY_H / 2, cz);  /* keyY template */
      var motion = new THREE.Group(); slot.add(motion); spin.add(slot);
      var mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(skill.color), roughness: 0.34,
        clearcoat: 0.12, clearcoatRoughness: 0.38,
        emissive: new THREE.Color(skill.color), emissiveIntensity: 0
      });
      var cap = new THREE.Mesh(w ? keycapGeometry(w) : capGeo, mat);
      cap.castShadow = cap.receiveShadow = true;
      motion.add(cap);
      if (skill.label) {
        var logo = new THREE.Mesh(
          new THREE.PlaneGeometry(LOGO, LOGO),
          new THREE.MeshStandardMaterial({
            map: logoTexture(skill), transparent: true, roughness: 0.6,
            depthWrite: false
          }));
        logo.rotation.x = -Math.PI / 2;
        logo.position.y = KEY_H - 0.055;
        motion.add(logo);
      }
      var k = { slot: slot, motion: motion, cap: cap, mat: mat, skill: skill,
        pressAmt: 0, pressTarget: 0, revealY: 0, visibleAt: 0, dropAt: 0 };
      cap.userData.key = k;
      keys.push(k);
      return k;
    }
    SKILLS.forEach(function (skill, i) {
      addKey(skill,
        (i % COLS - (COLS - 1) / 2) * PITCH,
        (Math.floor(i / COLS) - rows / 2) * PITCH);
    });
    /* Baris bawah: spasi lebar di tengah + dua keycap aksen */
    var spaceZ = (rows - rows / 2) * PITCH;
    addKey({ label: '', color: '#22262b' }, -2.3 * PITCH, spaceZ, 1.4);
    var spaceKey = addKey({ label: '', color: '#171819' }, 0, spaceZ, 3.1);
    addKey({ label: '', color: '#22262b' }, 2.3 * PITCH, spaceZ, 1.4);

    /* ---- input: hover mouse = tekan, ketik fisik = tekan (input.ts) ---- */
    var PHYSICAL = ['QWERTY', 'ASDFGH', 'ZXCVBN']; /* bottom-aligned 3 baris */
    var byCode = {};
    SKILLS.forEach(function (s, i) {
      var row = PHYSICAL[Math.floor(i / COLS)];
      if (row) byCode['Key' + row[i % COLS]] = keys[i];
    });
    var held = {};
    function setPressed(k, down) { if (k) k.pressTarget = down ? 1 : 0; }
    window.addEventListener('keydown', function (e) {
      if (e.target && e.target.closest &&
          e.target.closest("input, textarea, select, [contenteditable]")) return;
      var k = e.code === 'Space' ? spaceKey : byCode[e.code];
      if (k && !held[e.code]) { held[e.code] = k; setPressed(k, true); }
    });
    window.addEventListener('keyup', function (e) {
      if (held[e.code]) { setPressed(held[e.code], false); delete held[e.code]; }
    });
    window.addEventListener('blur', function () {
      Object.keys(held).forEach(function (c) { setPressed(held[c], false); });
      held = {}; setPressed(hoverKey, false); hoverKey = null;
    });

    var raycaster = new THREE.Raycaster();
    var hoverKey = null, mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener('pointermove', function (e) {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
      mouse.px = e.clientX; mouse.py = e.clientY; mouse.seen = true;
      /* mouse hover & geser jari sama-sama menekan keycap (template:
         hover mouse = press; sentuhan diperluas untuk HP) */
      raycaster.setFromCamera(new THREE.Vector2(mouse.tx, -mouse.ty), camera);
      var hit = raycaster.intersectObjects(keys.map(function (k) { return k.cap; }))[0];
      var k = hit ? hit.object.userData.key : null;
      if (k !== hoverKey) {
        if (hoverKey && !Object.values(held).includes(hoverKey)) setPressed(hoverKey, false);
        hoverKey = k;
        if (hoverKey) setPressed(hoverKey, true);
      }
    }, { passive: true });
    ['pointerup','pointercancel'].forEach(function (ev) {
      window.addEventListener(ev, function (e) {
        if (e.pointerType === 'mouse') return;
        if (hoverKey && !Object.values(held).includes(hoverKey)) setPressed(hoverKey, false);
        hoverKey = null;
      }, { passive: true });
    });

    /* ---- ElasticCursor template (ringan): blob 50px mengikuti kursor,
       memampat searah kecepatan gerak (getScale min(dist/735,0.35),
       getAngle atan2), membungkus link/tombol yang dihover, target
       tertarik magnetis maks 12px. pointer-events none, tidak
       mengganggu klik; mati di HP & reduced-motion. ---- */
    var blob = null, blobState = null;
    if (!reduced && window.matchMedia('(pointer:fine)').matches) {
      blob = document.createElement('div');
      blob.setAttribute('aria-hidden','true');
      blob.style.cssText = 'position:fixed;left:0;top:0;width:50px;height:50px;' +
        'border:1.5px solid rgba(103,232,249,.55);border-radius:50%;' +
        'background:radial-gradient(circle,rgba(103,232,249,.14),rgba(103,232,249,0) 70%);' +
        'pointer-events:none;z-index:9999;opacity:0;will-change:transform,width,height;';
      document.body.appendChild(blob);
      blobState = { x: innerWidth/2, y: innerHeight/2, w: 50, h: 50, r: 25, wrap: null };
      document.addEventListener('mouseover', function (e) {
        var t = e.target.closest && e.target.closest('a,button,[role=button]');
        blobState.wrap = t || null;
      }, { passive: true });
    }
    function updateBlob() {
      if (!blob || !mouse.seen) return;
      var st = blobState, tx = mouse.px, ty = mouse.py, tw = 50, th = 50, tr = 25;
      if (st.wrap && document.contains(st.wrap)) {
        var r = st.wrap.getBoundingClientRect();
        tx = r.left + r.width/2; ty = r.top + r.height/2;
        tw = r.width + 16; th = r.height + 16; tr = 12;
      }
      var dx = tx - st.x, dy = ty - st.y;
      st.x += dx * 0.2; st.y += dy * 0.2;
      st.w += (tw - st.w) * 0.2; st.h += (th - st.h) * 0.2; st.r += (tr - st.r) * 0.2;
      var squeeze = st.wrap ? 0 : Math.min(Math.hypot(dx, dy) / 735, 0.35);
      var ang = Math.atan2(dy, dx);
      blob.style.opacity = '1';
      blob.style.width = st.w + 'px'; blob.style.height = st.h + 'px';
      blob.style.borderRadius = st.r + 'px';
      blob.style.transform = 'translate(' + (st.x - st.w/2) + 'px,' + (st.y - st.h/2) +
        'px) rotate(' + ang + 'rad) scale(' + (1 + squeeze) + ',' + (1 - squeeze) + ')';
    }

    /* ---- pose per section scroll (motion.ts), disesuaikan untuk background ---- */
    var POSES = {
      hero:     { x: 2.4,  y: -2.9, s: 0.80, yaw: 0 },
      skills:   { x: 0,    y: -3.1, s: 1.00, yaw: Math.PI / 12 },
      projects: { x: -2.4, y: -2.9, s: 0.90, yaw: Math.PI / 6 },
      contact:  { x: 2.6,  y: -3.2, s: 0.75, yaw: -Math.PI / 12 }
    };
    var pose = { x: POSES.hero.x, y: POSES.hero.y, s: POSES.hero.s, yaw: 0 };
    var poseFrom = null, poseTo = POSES.hero, poseStart = 0, section = 'hero';
    function syncSection() {
      var next = 'hero';
      [['skills', 0.5], ['projects', 0.7], ['contact', 0.3]].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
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
    window.addEventListener('resize', resize);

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
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !reduced) raf = requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    });

    function applyFrame(now, instant) {
      var t = (now - start) / 1000;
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
      board.position.set(pose.x + mouse.x * 0.55, pose.y + floatY - mouse.y * 0.32, 0);
      board.scale.setScalar(pose.s * fitScale);
      spin.rotation.y = -Math.PI / 12 + pose.yaw + sway + mouse.x * 0.22;
      spin.rotation.x = 0.119863065 - mouse.y * 0.12;
      spin.rotation.z = mouse.x * -0.03;
      updateBlob();

      keys.forEach(function (k) {
        if (!reduced) {
          k.motion.visible = t >= k.visibleAt;
          var dt = (t - k.dropAt) / 0.5;
          k.revealY = dt <= 0 ? 0.506 : dt >= 1 ? 0 : 0.506 * (1 - Ease.bounceOut(dt));
        }
        /* tekan: travel -keyHeight*0.6, transisi 0.1s easeInOut, emissive 0.7 */
        var dir = k.pressTarget - k.pressAmt;
        var step = Math.sign(dir) * Math.min(Math.abs(dir), 1 / 60 / 0.1);
        k.pressAmt += reduced ? dir : step;
        var e = Ease.easeInOut(Math.max(0, Math.min(1, k.pressAmt)));
        k.motion.position.y = k.revealY - e * KEY_H * 0.6;
        k.mat.emissiveIntensity = e * 0.7;
      });
      renderer.render(scene, camera);
    }
    function frame(now) {
      if (!running) return;
      applyFrame(now, false);
      if (!reduced) raf = requestAnimationFrame(frame);
    }
    resize();
    syncSection();
    if (reduced) { pose.s = poseTo.s; applyFrame(performance.now(), true); }
    else raf = requestAnimationFrame(frame);
  }
})();
