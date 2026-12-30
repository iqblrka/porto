/* ============================
   TAILWIND CONFIGURATION
   Konfigurasi theme kini di ./tailwind.config.js (dipakai oleh build statis Tailwind CSS).
   Tidak perlu lagi set `tailwind.config` di runtime.
   ============================ */

/* ============================
   PARTIKEL BACKGROUND
   ============================ */
function initParticles() {
    // Kurangi partikel di HP/tablet untuk hemat CPU & baterai
    const isMobile = window.matchMedia('(pointer: coarse)').matches;
    const particleCount = isMobile ? 15 : 40;

    particlesJS("particles-js", {
        particles: {
            number:  { value: particleCount, density: { enable: true, value_area: 800 } },
            color:   { value: ["#3b82f6", "#06b6d4", "#ffffff"] },
            shape:   { type: "circle" },
            opacity: { value: 0.2, random: true, anim: { enable: true, speed: 0.5, opacity_min: 0.05, sync: false } },
            size:    { value: 2, random: true, anim: { enable: true, speed: 1, size_min: 0.5, sync: false } },
            line_linked: { enable: false },
            move: {
                enable: true, speed: 0.3, direction: "none",
                random: true, straight: false, out_mode: "out", bounce: false
            }
        },
        interactivity: {
            detect_on: "canvas",
            events: {
                onhover: { enable: false },
                onclick: { enable: false },
                resize:  true
            }
        },
        retina_detect: false // hemat piksel canvas full-screen (PageSpeed desktop)
    });
}

/* ============================
   VANILLA TILT (Desktop only)
   ============================ */
function initTilt() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch) {
        VanillaTilt.init(document.querySelectorAll(".tilt-card"), {
            max:         8,
            speed:       300,
            glare:       true,
            "max-glare": 0.15,
            perspective: 1000,
            scale:       1.02,
            gyroscope:   false
        });
    }
}

/* ============================
   MOUSE GLOW
   ============================ */
function initMouseGlow() {
    const mouseGlow = document.getElementById('mouse-glow');
    let mouseX = 0, mouseY = 0;
    let glowX  = 0, glowY  = 0;

    let glowRaf = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!glowRaf) glowRaf = requestAnimationFrame(animate);
    }, { passive: true });

    function animate() {
        glowRaf = 0;
        if (document.hidden) return;
        glowX += (mouseX - glowX) * 0.1;
        glowY += (mouseY - glowY) * 0.1;
        mouseGlow.style.setProperty('--mouse-x', `${glowX}px`);
        mouseGlow.style.setProperty('--mouse-y', `${glowY}px`);
        // berhenti saat glow sudah sampai: tidak ada rAF abadi saat idle
        if (Math.abs(mouseX - glowX) > 0.5 || Math.abs(mouseY - glowY) > 0.5)
            glowRaf = requestAnimationFrame(animate);
    }
}

/* ============================
   MOBILE MENU
   ============================ */
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon   = document.getElementById('menu-icon');
let menuOpen = false;

function toggleMenu() {
    menuOpen = !menuOpen;
    if (menuOpen) {
        mobileMenu.classList.remove('hidden');
        // Delay sedikit agar transisi max-height berjalan setelah display berubah
        requestAnimationFrame(() => {
            requestAnimationFrame(() => mobileMenu.classList.add('open'));
        });
    } else {
        closeMenu();
    }
    menuIcon.classList.toggle('fa-bars',  !menuOpen);
    menuIcon.classList.toggle('fa-times',  menuOpen);
}

function closeMenu() {
    if (!menuOpen && mobileMenu.classList.contains('hidden')) return;
    menuOpen = false;
    mobileMenu.classList.remove('open');
    menuIcon.classList.remove('fa-times');
    menuIcon.classList.add('fa-bars');
    // Sembunyikan setelah transisi selesai (400ms sesuai CSS)
    setTimeout(() => mobileMenu.classList.add('hidden'), 400);
}

/* ============================
   NAVBAR SCROLL
   ============================ */
function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 30) {
            navbar.classList.add('shadow-xl');
        } else {
            navbar.classList.remove('shadow-xl');
        }
        // Tutup menu mobile saat scroll
        if (menuOpen) closeMenu();
    });
}

/* ============================
   ESC KEY — tutup menu mobile (a11y)
   ============================ */
function initEscapeKey() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuOpen) closeMenu();
    });
}

/* ============================
   SCROLL REVEAL + SKILL BARS
   ============================ */
let scrollRevealStarted = false;
function initScrollReveal() {
    if (scrollRevealStarted) return;
    scrollRevealStarted = true;
    const els = Array.from(document.querySelectorAll('.scroll-reveal'));
    if (!els.length) return;

    const reveal = (el) => {
        el.classList.add('active');
        el.querySelectorAll('.skill-bar').forEach(bar => bar.classList.add('active'));
    };
    const revealAll = () => els.forEach(reveal);

    // Tanpa IntersectionObserver / reduced-motion: langsung tampil semua.
    if (!('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        revealAll();
        return;
    }

    // threshold 0 (BUKAN 0.1): .scroll-reveal membungkus satu section utuh
    // yang jauh lebih tinggi dari viewport, jadi rasio terlihatnya bisa
    // tidak pernah mencapai 10% dan section tidak pernah ter-reveal.
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                reveal(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });
    els.forEach(el => observer.observe(el));

    // Cadangan manual: cek posisi saat init + scroll/resize (rAF-throttled),
    // untuk berjaga bila observer tidak menembak (mis. lompat anchor).
    let ticking = false;
    const checkVisible = () => {
        ticking = false;
        const limit = window.innerHeight * 0.95;
        els.forEach(el => {
            if (el.classList.contains('active')) return;
            const r = el.getBoundingClientRect();
            if (r.top < limit && r.bottom > 0) reveal(el);
        });
    };
    const queueCheck = () => {
        if (!ticking) { ticking = true; requestAnimationFrame(checkVisible); }
    };
    window.addEventListener('scroll', queueCheck, { passive: true });
    window.addEventListener('resize', queueCheck, { passive: true });
    checkVisible();

    // Failsafe terakhir: apa pun yang terjadi, konten tidak boleh hilang
    // permanen — 4 detik setelah init semua section dipaksa tampil.
    setTimeout(revealAll, 4000);
}

/* ============================
   SCROLLSPY NAV
   ============================ */
function initScrollSpy() {
    const links = Array.from(document.querySelectorAll(
        '#navbar a[href^="#"], #mobile-menu a[href^="#"]'));
    const sections = ['home', 'about', 'projects', 'certificates', 'skills', 'contact']
        .map(id => document.getElementById(id)).filter(Boolean);
    if (!links.length || !sections.length) return;
    let ticking = false;
    const update = () => {
        ticking = false;
        const probe = window.scrollY + window.innerHeight * 0.35;
        let current = sections[0];
        sections.forEach(sec => { if (sec.offsetTop <= probe) current = sec; });
        if (window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 2)
            current = sections[sections.length - 1];
        links.forEach(a => {
            const on = a.getAttribute('href') === '#' + current.id;
            a.classList.toggle('nav-active', on);
            if (on) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
        });
    };
    const queue = () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    update();
}

/* ============================
   FORM KONTAK — BUKA GMAIL
   ============================ */
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        const nama  = document.getElementById('nama').value.trim();
        const email = document.getElementById('email').value.trim();
        const pesan = document.getElementById('pesan').value.trim();

        const toEmail  = 'muhammad.iqbal.rakha@gmail.com';
        const subject  = `Pesan Portfolio - ${nama}`;
        const body     = `Halo M. Iqbal Rakha,\n\nSaya ${nama} (${email}) mengirim pesan via website:\n\n"${pesan}"`;
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(toEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        window.open(gmailUrl, '_blank', 'noopener,noreferrer');
        this.reset();
    });
}

/* ============================
   BACK TO TOP BUTTON
   ============================ */
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    // Tampilkan setelah scroll 400px dari atas
    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            btn.classList.add('show');
        } else {
            btn.classList.remove('show');
        }
    }, { passive: true });

    // Klik → scroll ke atas dengan smooth
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ============================
   THEME TOGGLE (Dark / Light)
   ============================ */
function toggleTheme() {
    const body = document.body;
    const btn = document.getElementById('theme-toggle');
    const icon = btn ? btn.querySelector('i') : null;

    const current = body.dataset.theme === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    body.dataset.theme = next;

    if (icon) {
        icon.className = next === 'light' ? 'fas fa-sun text-base' : 'fas fa-moon text-base';
    }

    try { localStorage.setItem('theme', next); } catch (e) {}

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = next === 'light' ? '#f1f5f9' : '#080c16';
}

function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = saved || (prefersLight ? 'light' : 'dark');
    document.body.dataset.theme = theme;

    const btn = document.getElementById('theme-toggle');
    const icon = btn ? btn.querySelector('i') : null;
    if (icon) icon.className = theme === 'light' ? 'fas fa-sun text-base' : 'fas fa-moon text-base';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = theme === 'light' ? '#f1f5f9' : '#080c16';
}

/* ============================
   SCROLL PROGRESS BAR
   ============================ */
function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    function update() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        bar.style.width = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
}

/* ============================
   FILTER PROYEK
   ============================ */
function initProjectFilter() {
    const filterWrap = document.getElementById('project-filter');
    const cards = document.querySelectorAll('#project-grid .project-card-link');
    if (!filterWrap || cards.length === 0) return;

    const buttons = filterWrap.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            buttons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            cards.forEach(card => {
                const cats = card.dataset.category || '';
                const show = filter === 'all' || cats.split(' ').includes(filter);
                card.classList.toggle('filtered-out', !show);
                if (show) {
                    card.classList.remove('filtered-in');
                    void card.offsetWidth;
                    card.classList.add('filtered-in');
                }
            });
        });
    });
}

/* ============================
   SALIN EMAIL
   ============================ */
function copyEmail(btn) {
    const email = 'muhammad.iqbal.rakha@gmail.com';
    const icon = btn.querySelector('i');
    const done = () => {
        btn.classList.add('copied');
        if (icon) icon.className = 'fas fa-check text-xs';
        setTimeout(() => {
            btn.classList.remove('copied');
            if (icon) icon.className = 'fas fa-copy text-xs';
        }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done).catch(done);
    } else {
        const ta = document.createElement('textarea');
        ta.value = email;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
    }
}

/* ============================
   BLOG / TULISAN (render dari blog-data.js)
   ============================ */
function initBlog() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;

    const posts = (typeof BLOG_POSTS !== 'undefined') ? BLOG_POSTS : [];
    if (posts.length === 0) {
        grid.innerHTML = '<div class="text-center text-gray-500 text-sm sm:col-span-2 py-10">Belum ada tulisan. Nanti di sini!</div>';
        return;
    }

    const formatDate = (iso) => {
        try {
            return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
        } catch (e) { return iso; }
    };

    grid.innerHTML = posts.map(post => `
        <a href="${post.link}" target="_blank" rel="noopener noreferrer"
           class="blog-card glass-effect rounded-2xl tilt-card shadow-lg hover:shadow-2xl border border-white/5 flex flex-col group transition-all duration-300">
            <div class="h-2 bg-gradient-to-r from-secondary to-accent rounded-t-2xl"></div>
            <div class="p-6 flex flex-col flex-grow bg-darkCard/60 backdrop-blur-md relative z-10">
                <div class="text-3xl mb-3">${post.emoji || '📝'}</div>
                <h3 class="text-base sm:text-lg font-bold text-gray-100 mb-2 leading-snug group-hover:text-secondary transition-colors">${post.title}</h3>
                <p class="text-gray-400 text-sm mb-4 leading-relaxed flex-1">${post.excerpt}</p>
                <div class="flex flex-wrap gap-1.5 mb-4">
                    ${(post.tags || []).map(t => `<span class="text-[10px] bg-secondary/15 border border-secondary/25 text-blue-200 px-2 py-0.5 rounded">${t}</span>`).join('')}
                </div>
                <div class="flex items-center justify-between pt-3 border-t border-white/5">
                    <span class="text-xs text-gray-500"><i class="far fa-clock mr-1"></i>${formatDate(post.date)} · ${post.readTime} mnt</span>
                    <span class="text-xs text-secondary font-semibold group-hover:translate-x-1 transition-transform inline-block">Baca <i class="fas fa-arrow-right text-[10px]"></i></span>
                </div>
            </div>
        </a>
    `).join('');
}

/* ============================
   INIT — Tunggu DOM siap
   ============================ */
// Reveal itu ringan dan menentukan konten terlihat/tidak, jadi jalan
// SEGERA (script ini defer: DOM sudah ter-parse) — tidak menunggu
// DOMContentLoaded apalagi init efek berat yang ditunda.
initScrollReveal();
initScrollSpy();
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavbarScroll();
    initEscapeKey();
    initScrollReveal();
    initContactForm();
    initBackToTop();
    initScrollProgress();
    initProjectFilter();
    initBlog();
    // Efek berat (partikel, tilt, mouse glow) + script CDN-nya baru
    // dimuat saat interaksi pertama atau 6 detik setelah load, mana
    // yang duluan: render loop particles.js & parse vanilla-tilt tidak
    // lagi jadi long task di jendela pengukuran PageSpeed. Tampilan
    // akhir sama; hover pertama langsung menyalakannya.
    let effectsStarted = false;
    const loadScript = (src) => new Promise((res) => {
        const el = document.createElement('script');
        el.src = src; el.onload = res; el.onerror = res;
        document.head.appendChild(el);
    });
    const initEffects = () => {
        if (effectsStarted) return; effectsStarted = true;
        cleanupEffects();
        initMouseGlow();
        loadScript('https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js')
            .then(() => { if (window.particlesJS) initParticles(); });
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/vanilla-tilt/1.7.0/vanilla-tilt.min.js')
            .then(() => { if (window.VanillaTilt) initTilt(); });
    };
    const effectEvents = ['pointermove', 'pointerdown', 'scroll', 'touchstart', 'keydown'];
    let effectsTimer = 0;
    function cleanupEffects() {
        effectEvents.forEach(ev => window.removeEventListener(ev, initEffects));
        clearTimeout(effectsTimer);
    }
    effectEvents.forEach(ev =>
        window.addEventListener(ev, initEffects, { passive: true }));
    const armIdleEffects = () => { effectsTimer = setTimeout(initEffects, 6000); };
    if (document.readyState === 'complete') armIdleEffects();
    else window.addEventListener('load', armIdleEffects, { once: true });
});