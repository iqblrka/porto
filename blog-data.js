/* ============================================================
   BLOG DATA — Tulisan & Catatan
   Edit konten blog di sini. Tambah/kurangi objek bebas;
   halaman akan otomatis me-render di section #writing.
   ============================================================ */
const BLOG_POSTS = [
    {
        id: "simpelsi-arsitektur",
        title: "Membangun SimpelSi: Arsitektur Web + Mobile untuk Pelaporan Sampah Ilegal",
        excerpt: "Bagaimana saya merancang alur pelaporan, memvalidasi laporan dengan koordinat peta, dan menyinkronkan data antar admin kecamatan di sistem SimpelSi.",
        tags: ["PHP", "MySQL", "Android", "MVC"],
        date: "2026-01-15",
        readTime: 6,
        link: "https://pameran-jti.polije.ac.id/product/418/simpelsi-sistem-pelaporan-sampah-ilegal",
        emoji: "🗑️"
    },
    {
        id: "farmcode-game-dev",
        title: "Belajar Game Design dari FarmCode: Edukasi Pertanian untuk Anak 9-12",
        excerpt: "Catatan merancang mekanik permainan edukasi di Unity: bagaimana narasi, umpan balik, dan progresi level dipakai agar anak belajar tanpa merasa belajar.",
        tags: ["Unity", "C#", "Game Design"],
        date: "2026-01-02",
        readTime: 5,
        link: "https://youtu.be/SLkD5RecxyY",
        emoji: "🎮"
    },
    {
        id: "sumberdaya-kasir-desk",
        title: "Java + MySQL untuk Aplikasi Kasir UMKM: Pelajaran dari Go-Book",
        excerpt: "Dibalik aplikasi kasir toko kelontong, ada masalah nyata: konsistensi data, manajemen keuangan, dan UX yang ramah untuk pengguna non-teknis. Ini yang saya pelajari.",
        tags: ["Java", "MySQL", "Desktop", "SOLID"],
        date: "2025-12-20",
        readTime: 7,
        link: "https://pameran-jti.polije.ac.id/product/232/go-book",
        emoji: "📚"
    }
];
