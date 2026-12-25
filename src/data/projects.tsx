import SlideShow from "@/components/slide-show";
import { Button } from "@/components/ui/button";
import { TypographyH3, TypographyP } from "@/components/ui/typography";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";
const BASE_PATH = "/assets/projects-screenshots";

const MaskIcon = ({ src, title }: { src: string; title?: string }) => (
  <span
    role="img"
    aria-label={title}
    className="block bg-current"
    style={{
      width: "1em", height: "1em",
      WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`,
      WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat",
      WebkitMaskPosition: "center", maskPosition: "center",
      WebkitMaskSize: "contain", maskSize: "contain",
    }}
  />
);

const ProjectsLinks = ({ live, repo, liveLabel }: { live?: string; repo?: string; liveLabel?: string }) => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-start gap-3 my-3 mb-8">
      {live && live !== "#" && (
        <Link className="font-mono underline flex gap-2" rel="noopener" target="_new" href={live}>
          <Button variant={"default"} size={"sm"}>
            {liveLabel ?? "Lihat Proyek"}
            <ArrowUpRight className="ml-3 w-5 h-5" />
          </Button>
        </Link>
      )}
      {repo && repo !== "#" && (
        <Link className="font-mono underline flex gap-2" rel="noopener" target="_new" href={repo}>
          <Button variant={"default"} size={"sm"}>
            Repo GitHub
            <ArrowUpRight className="ml-3 w-5 h-5" />
          </Button>
        </Link>
      )}
    </div>
  );
};

export type Skill = { title: string; bg: string; fg: string; icon: ReactNode };
const brand = (title: string, file: string): Skill => ({
  title, bg: "black", fg: "white",
  icon: <MaskIcon src={`/assets/logos/${file}`} title={title} />,
});
const text = (title: string, mark: string): Skill => ({
  title, bg: "black", fg: "white",
  icon: <span className="text-xs font-bold">{mark}</span>,
});
const PROJECT_SKILLS = {
  godot: text("Godot 4", "G4"),
  gdscript: text("GDScript", "GD"),
  android: text("Android", "And"),
  html: text("HTML", "H5"),
  css: text("CSS", "C3"),
  js: brand("JavaScript", "javascript-mono.svg"),
  tailwind: brand("Tailwind CSS", "tailwind-css-mono.svg"),
  php: text("PHP", "php"),
  mysql: text("MySQL", "SQL"),
  java: text("Java", "Java"),
  python: brand("Python", "python-mono.svg"),
  git: text("Git", "git"),
};

export type Project = {
  id: string;
  category: string;
  title: string;
  src: string;
  screenshots: string[];
  skills: { frontend: Skill[]; backend: Skill[] };
  content: React.ReactNode | any;
  github?: string;
  live: string;
};

const projects: Project[] = [
  {
    id: "rogue-fighters-arena",
    category: "Game Fighting · 2025–sekarang",
    title: "Rogue Fighters Arena",
    src: `${BASE_PATH}/rogue-fighters-arena/landing.svg`,
    screenshots: ["landing.svg"],
    skills: {
      frontend: [PROJECT_SKILLS.godot, PROJECT_SKILLS.gdscript, PROJECT_SKILLS.android],
      backend: [PROJECT_SKILLS.git],
    },
    live: "#",
    github: "https://github.com/IbnuSR/RogueFightersArena",
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Game fighting 2D dengan 22 petarung dan 4 chapter mode cerita.
          </TypographyP>
          <TypographyP className="font-mono">
            Dibangun dengan Godot 4.7 untuk Android &amp; PC (2025–sekarang), bertiga
            bersama IbnuSR dan MuhFerdian. Fitur: 4 chapter mode cerita, Free Battle,
            kontrol sentuh 8 tombol untuk Android, AI musuh dengan tingkat kesulitan,
            dan 181 sprite sheet animasi. Kontribusi saya di gameplay, sprite, audio,
            dan build Android.
          </TypographyP>
          <ProjectsLinks repo={this.github} />
          <TypographyH3 className="my-4 mt-8">Keputusan teknis tersulit</TypographyH3>
          <p className="font-mono mb-2">
            Satu core fighter untuk 22 karakter dengan data stat per karakter, supaya
            balancing dan animasi konsisten di PC maupun HP.
          </p>
          <p className="font-mono mb-2">Segera rilis di itch.io.</p>
          <SlideShow images={[`${BASE_PATH}/rogue-fighters-arena/landing.svg`]} />
        </div>
      );
    },
  },
  {
    id: "farmcode",
    category: "Game Edukasi · Juara 3 KMIPN VII",
    title: "FarmCode",
    src: `${BASE_PATH}/farmcode/landing.svg`,
    screenshots: ["landing.svg"],
    skills: {
      frontend: [PROJECT_SKILLS.godot, PROJECT_SKILLS.gdscript],
      backend: [PROJECT_SKILLS.git],
    },
    live: "#",
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Juara 3 KMIPN VII 2025 — Politeknik Negeri Padang.
          </TypographyP>
          <TypographyP className="font-mono">
            Game edukasi pertanian untuk anak usia 9–12 tahun. Narasi dan mekanik
            permainannya menjadi penentu kemenangan kategori Pengembangan Aplikasi
            Permainan (Narration &amp; Storytelling) di KMIPN VII 2025, Politeknik
            Negeri Padang.
          </TypographyP>
          <SlideShow images={[`${BASE_PATH}/farmcode/landing.svg`]} />
        </div>
      );
    },
  },
  {
    id: "simpelsi",
    category: "Web · Layanan Masyarakat",
    title: "SimpelSi",
    src: `${BASE_PATH}/simpelsi/landing.svg`,
    screenshots: ["landing.svg"],
    skills: {
      frontend: [PROJECT_SKILLS.html, PROJECT_SKILLS.css, PROJECT_SKILLS.js, PROJECT_SKILLS.tailwind],
      backend: [PROJECT_SKILLS.php, PROJECT_SKILLS.mysql],
    },
    live: "https://pameran-jti.polije.ac.id/product/418/simpelsi-sistem-pelaporan-sampah-ilegal",
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Sistem pelaporan sampah ilegal di Nganjuk.
          </TypographyP>
          <TypographyP className="font-mono">
            Sistem pelaporan sampah ilegal yang mempermudah masyarakat Nganjuk
            melaporkan sampah yang tidak pada tempatnya. Dipamerkan di Pameran JTI Polije.
          </TypographyP>
          <ProjectsLinks live={this.live} liveLabel="Lihat di Pameran JTI" />
          <SlideShow images={[`${BASE_PATH}/simpelsi/landing.svg`]} />
        </div>
      );
    },
  },
  {
    id: "go-book",
    category: "Desktop · UMKM",
    title: "Go-Book",
    src: `${BASE_PATH}/go-book/landing.svg`,
    screenshots: ["landing.svg"],
    skills: {
      frontend: [PROJECT_SKILLS.java],
      backend: [PROJECT_SKILLS.mysql],
    },
    live: "https://pameran-jti.polije.ac.id/product/232/go-book",
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Aplikasi kasir desktop untuk UMKM toko kelontong.
          </TypographyP>
          <TypographyP className="font-mono">
            Aplikasi desktop kasir untuk UMKM toko kelontong dengan manajemen keuangan
            lengkap — pencatatan transaksi lebih rapi, kesalahan perhitungan berkurang.
            Dipamerkan di Pameran JTI Polije.
          </TypographyP>
          <ProjectsLinks live={this.live} liveLabel="Lihat di Pameran JTI" />
          <SlideShow images={[`${BASE_PATH}/go-book/landing.svg`]} />
        </div>
      );
    },
  },
  {
    id: "cuci-dosa",
    category: "Web · UMKM",
    title: "Cuci Dosa",
    src: `${BASE_PATH}/cuci-dosa/landing.svg`,
    screenshots: ["landing.svg"],
    skills: {
      frontend: [PROJECT_SKILLS.html, PROJECT_SKILLS.css, PROJECT_SKILLS.js, PROJECT_SKILLS.tailwind],
      backend: [PROJECT_SKILLS.php, PROJECT_SKILLS.mysql],
    },
    live: "https://pameran-jti.polije.ac.id/product/99/cuci-dosa",
    get content() {
      return (
        <div>
          <TypographyP className="font-mono text-2xl text-center">
            Platform keuangan UMKM cuci mobil.
          </TypographyP>
          <TypographyP className="font-mono">
            Platform untuk pelaku usaha UMKM cuci mobil mengelola keuangan dan
            mencatat transaksi harian. Dipamerkan di Pameran JTI Polije.
          </TypographyP>
          <ProjectsLinks live={this.live} liveLabel="Lihat di Pameran JTI" />
          <SlideShow images={[`${BASE_PATH}/cuci-dosa/landing.svg`]} />
        </div>
      );
    },
  },
];
export default projects;
