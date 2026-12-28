import { CERTIFICATIONS, STATS, TESTIMONIALS, WRITINGS } from "@/data/constants";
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
        desc="Mahasiswa D4 Teknik Informatika dengan ketertarikan kuat pada pengembangan perangkat lunak (Software Engineering) + game developer."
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
              Mahasiswa D4 Teknik Informatika di{" "}
              Politeknik Negeri Jember PSDKU Nganjuk{" "}
              (2024–2028), sebelumnya Jurusan MIPA di SMAN 1 Rejoso, Rejoso,
              Nganjuk, Jawa Timur (2021–2024). Saya membangun game fighting 22
              karakter dengan Godot, aplikasi untuk UMKM dan masyarakat, dan game
              edukasi yang juara di tingkat nasional.
            </p>
            <p>
              Saya adalah mahasiswa yang aktif mengeksplorasi berbagai teknologi
              pengembangan aplikasi, mulai dari basis Web, Desktop, hingga Mobile
              (Android). Selama masa studi, saya telah mengembangkan berbagai proyek
              aplikasi yang berfokus pada solusi nyata untuk masyarakat, termasuk
              sistem pelaporan sampah ilegal dan aplikasi kasir untuk UMKM.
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
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
              {CERTIFICATIONS.map((cert) => {
                const inner = (
                  <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cert.image}
                    alt={`Sertifikat ${cert.title} — ${cert.issuer}`}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover rounded-md border border-border group-hover:opacity-90 transition"
                  />
                  <p className="mt-1.5 text-sm font-medium text-foreground leading-snug">
                    {cert.title}
                  </p>
                  <p className="text-xs">
                    {cert.issuer} · {cert.date}
                  </p>
                  </>
                );
                return cert.href ? (
                  <a key={cert.title} href={cert.href} target="_blank" rel="noopener" className="group block">{inner}</a>
                ) : (
                  <div key={cert.title} className="group block">{inner}</div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        {TESTIMONIALS.map((t) => (
          <Card key={t.name} className="bg-card/70 backdrop-blur-sm">
            <CardContent className="pt-6 space-y-3">
              <p className="text-muted-foreground leading-relaxed">“{t.quote}”</p>
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-sm text-muted-foreground">{t.role}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="bg-card/70 backdrop-blur-sm mt-4">
        <CardHeader>
          <CardTitle>Tulisan &amp; Catatan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {WRITINGS.map((w) => {
            const inner = (
              <>
              <p className="font-medium group-hover:underline">{w.title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{w.excerpt}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {w.date} · {w.readTime} menit baca · {w.tags.join(" · ")}
              </p>
              </>
            );
            return w.href ? (
              <a key={w.title} href={w.href} target="_blank" rel="noopener" className="block group">{inner}</a>
            ) : (
              <div key={w.title} className="block group">{inner}</div>
            );
          })}
        </CardContent>
      </Card>
    </SectionWrapper>
  );
};

export default AboutSection;
