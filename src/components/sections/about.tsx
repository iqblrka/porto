import { CERTIFICATIONS, STATS } from "@/data/constants";
import { config } from "@/data/config";
import { SectionHeader } from "./section-header";
import SectionWrapper from "../ui/section-wrapper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AboutSection = () => {
  return (
    <SectionWrapper id="about" className="w-full max-w-6xl mx-auto px-4 py-24">
      <SectionHeader
        id="about"
        title="Tentang Saya"
        desc="Mahasiswa D4 Teknik Informatika + game developer."
        className="mb-12 mt-0"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {STATS.map((stat) => (
          <Card key={stat.label} className="bg-card/70 backdrop-blur-sm text-center">
            <CardContent className="pt-6">
              <p className="font-display text-4xl font-bold">{stat.value}</p>
              <p className="mt-1 font-medium">{stat.label}</p>
              <p className="text-sm text-muted-foreground">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={config.avatar}
                alt={config.author}
                width={72}
                height={72}
                className="rounded-full border border-border"
                loading="lazy"
              />
              <div>
                <CardTitle>{config.author}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {config.location} · {config.status}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-muted-foreground leading-relaxed">
            <p>
              Mahasiswa D4 Teknik Informatika di Politeknik Negeri Jember PSDKU
              Nganjuk (2024–2028), sebelumnya SMA jurusan MIPA di Rejoso, Nganjuk
              (2021–2024). Saya membangun game fighting 22 karakter dengan Godot,
              aplikasi web untuk UMKM dan masyarakat, dan game edukasi yang juara
              di tingkat nasional.
            </p>
            <p>
              Saya mahasiswa yang aktif mengeksplorasi berbagai teknologi
              pengembangan aplikasi, dari basis data sampai game engine. Selama masa
              studi saya mengembangkan proyek yang berfokus pada solusi nyata untuk
              masyarakat — sistem pelaporan sampah ilegal, aplikasi kasir UMKM — dan
              game yang dimainkan orang beneran.
            </p>
            <p>
              <strong className="text-foreground">Sedang dipelajari:</strong>{" "}
              pengembangan web modern (Web &amp; UI/UX) dan AI untuk game.
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Prestasi &amp; Sertifikasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-muted-foreground leading-relaxed">
            <p>
              <strong className="text-foreground">Juara 3</strong> Pengembangan
              Aplikasi Permainan (Narration &amp; Storytelling) — KMIPN VII 2025,
              Politeknik Negeri Padang, karya FarmCode.
            </p>
            <ul className="list-disc list-outside ml-4 space-y-1.5">
              {CERTIFICATIONS.map((cert) => (
                <li key={cert}>{cert}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </SectionWrapper>
  );
};

export default AboutSection;
