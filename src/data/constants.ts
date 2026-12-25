// order = keycap layout, 6 per row
export enum SkillNames {
  GODOT = "godot",
  GDSCRIPT = "gdscript",
  HTML = "html",
  CSS = "css",
  JS = "js",
  TAILWIND = "tailwind",
  PHP = "php",
  MYSQL = "mysql",
  JAVA = "java",
  PYTHON = "python",
  GIT = "git",
  ANDROID = "android",
}
export type Skill = {
  id: number;
  name: string;
  label: string;
  shortDescription: string;
  color: string;
  icon: string;
  keyboardIcon?: string;
  keyboardColor?: string;
  shortcut?: string;
};
const devicon = (p: string) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${p}`;
export const SKILLS: Record<SkillNames, Skill> = {
  [SkillNames.GODOT]: {
    id: 1, name: "godot", label: "Godot 4",
    shortDescription: "Engine utama Rogue Fighters Arena & FarmCode 🎮",
    color: "#478cbf", icon: devicon("godot/godot-original.svg"),
    keyboardColor: "#2c5f7c",
  },
  [SkillNames.GDSCRIPT]: {
    id: 2, name: "gdscript", label: "GDScript",
    shortDescription: "Satu core fighter untuk 22 karakter 🥋",
    color: "#6aa9d8", icon: "https://cdn.simpleicons.org/godotengine/6AA9D8",
    keyboardColor: "#478cbf",
  },
  [SkillNames.HTML]: {
    id: 3, name: "html", label: "HTML",
    shortDescription: "Struktur web yang rapi dan semantik 🧱",
    color: "#e34f26", icon: devicon("html5/html5-original.svg"),
    keyboardColor: "#c7431f",
  },
  [SkillNames.CSS]: {
    id: 4, name: "css", label: "CSS",
    shortDescription: "Tampilan web yang enak dilihat 🎨",
    color: "#1572b6", icon: devicon("css3/css3-original.svg"),
    keyboardColor: "#125d94",
  },
  [SkillNames.JS]: {
    id: 5, name: "js", label: "JavaScript",
    shortDescription: "Interaksi web, dari DOM sampai animasi ⚡",
    color: "#f0db4f", icon: devicon("javascript/javascript-original.svg"),
    keyboardIcon: "/assets/keyboard/logos/js.svg", keyboardColor: "#d9b90a",
  },
  [SkillNames.TAILWIND]: {
    id: 6, name: "tailwind", label: "Tailwind CSS",
    shortDescription: "Utility-first, styling cepat tanpa ribet 🌪️",
    color: "#38bdf8", icon: devicon("tailwindcss/tailwindcss-original.svg"),
    keyboardIcon: "/assets/keyboard/logos/tailwind.svg", keyboardColor: "#0891b2",
  },
  [SkillNames.PHP]: {
    id: 7, name: "php", label: "PHP",
    shortDescription: "Backend aplikasi web UMKM & layanan masyarakat 🐘",
    color: "#777bb4", icon: devicon("php/php-original.svg"),
    keyboardColor: "#4f5b93",
  },
  [SkillNames.MYSQL]: {
    id: 8, name: "mysql", label: "MySQL",
    shortDescription: "Basis data transaksi dan keuangan 🗄️",
    color: "#4479a1", icon: devicon("mysql/mysql-original.svg"),
    keyboardColor: "#2f5b7a",
  },
  [SkillNames.JAVA]: {
    id: 9, name: "java", label: "Java",
    shortDescription: "Aplikasi desktop kasir Go-Book ☕",
    color: "#ed8b00", icon: devicon("java/java-original.svg"),
    keyboardColor: "#b96a00",
  },
  [SkillNames.PYTHON]: {
    id: 10, name: "python", label: "Python",
    shortDescription: "Scripting, otomasi, dan eksplorasi AI 🐍",
    color: "#3776ab", icon: devicon("python/python-original.svg"),
    keyboardColor: "#2b5d85",
  },
  [SkillNames.GIT]: {
    id: 11, name: "git", label: "Git & GitHub",
    shortDescription: "Kolaborasi tim dan deploy otomatis 🔀",
    color: "#f1502f", icon: devicon("git/git-original.svg"),
    keyboardIcon: "/assets/keyboard/logos/git.svg", keyboardColor: "#c73e1d",
  },
  [SkillNames.ANDROID]: {
    id: 12, name: "android", label: "Android",
    shortDescription: "Export & kontrol sentuh 8 tombol di HP 📱",
    color: "#3ddc84", icon: devicon("android/android-original.svg"),
    keyboardColor: "#1f9d5c",
  },
};

export type Experience = {
  id: number;
  periods: { start: string; end: string }[];
  title: string;
  company: string;
  description: string[];
  skills: SkillNames[];
};

export const EXPERIENCE: Experience[] = [
  {
    id: 1,
    periods: [{ start: "2025", end: "Present" }],
    title: "Game Developer — Rogue Fighters Arena",
    company: "Proyek tim bersama IbnuSR & MuhFerdian",
    description: [
      "Game fighting 2D Godot 4.7: 22 petarung, 4 chapter mode cerita, Free Battle, untuk Android & PC.",
      "Kontribusi di gameplay, sprite (181 sprite sheet animasi dibuat & di-QA sendiri), audio, dan build Android.",
      "Kontrol sentuh 8 tombol untuk Android dan AI musuh dengan tingkat kesulitan.",
      "Keputusan teknis tersulit: satu core fighter untuk 22 karakter dengan data stat per karakter, supaya balancing dan animasi konsisten di PC maupun HP.",
      "Segera rilis di itch.io.",
    ],
    skills: [SkillNames.GODOT, SkillNames.GDSCRIPT, SkillNames.ANDROID, SkillNames.GIT],
  },
  {
    id: 2,
    periods: [{ start: "2025", end: "2025" }],
    title: "Juara 3 KMIPN VII 2025 — FarmCode",
    company: "Politeknik Negeri Padang · Kategori Pengembangan Aplikasi Permainan (Narration & Storytelling)",
    description: [
      "FarmCode: game edukasi pertanian untuk anak usia 9–12 tahun.",
      "Narasi dan mekanik permainannya menjadi penentu kemenangan kategori Narration & Storytelling di KMIPN VII 2025.",
    ],
    skills: [SkillNames.GODOT, SkillNames.GDSCRIPT],
  },
  {
    id: 3,
    periods: [{ start: "2024", end: "2028" }],
    title: "D4 Teknik Informatika",
    company: "Politeknik Negeri Jember PSDKU Nganjuk",
    description: [
      "Mahasiswa D4 Teknik Informatika, berbasis di Nganjuk, Jawa Timur.",
      "Membangun aplikasi web untuk UMKM dan masyarakat: SimpelSi (pelaporan sampah ilegal Nganjuk), Go-Book (kasir desktop UMKM sembako), dan Cuci Dosa (keuangan UMKM cuci mobil).",
      "Sedang mempelajari pengembangan web modern (Web & UI/UX) dan AI untuk game.",
    ],
    skills: [SkillNames.HTML, SkillNames.CSS, SkillNames.JS, SkillNames.PHP, SkillNames.MYSQL, SkillNames.JAVA],
  },
  {
    id: 4,
    periods: [{ start: "2021", end: "2024" }],
    title: "SMA — Jurusan MIPA",
    company: "Rejoso, Nganjuk",
    description: ["Pendidikan menengah atas jurusan MIPA di Rejoso, Nganjuk."],
    skills: [SkillNames.PYTHON],
  },
];

export const STATS = [
  { value: "22", label: "karakter game fighting", sub: "4 chapter mode cerita" },
  { value: "Juara 3", label: "KMIPN VII 2025", sub: "Pengembangan Aplikasi Permainan" },
  { value: "181", label: "sprite sheet animasi", sub: "dibuat & di-QA sendiri" },
];

export const CERTIFICATIONS = [
  "Dicoding — Data Analytics: SQL",
  "Dicoding — Belajar Dasar AI",
  "Dicoding — Belajar Prinsip SOLID",
  "Dicoding — Memulai Pemrograman Java",
  "Remote Job with Gemini AI",
];

export const themeDisclaimers = {
  light: [
    "Mode terang aktif. Kacamata hitam disarankan 😎",
    "Terang benderang! Yakin mata aman?",
    "Mode terang: seperti arena siang hari di Dermaga.",
  ],
  dark: [
    "Kembali ke mode gelap, mode arena malam 🌙",
    "Mode gelap aktif. Selamat datang kembali.",
    "Gelap itu nyaman, seperti Dojo Bayangan.",
  ],
};
