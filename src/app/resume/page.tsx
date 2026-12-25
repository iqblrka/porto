import type { Metadata } from "next";
import Link from "next/link";
import { config } from "@/data/config";

export const metadata: Metadata = {
  title: `CV | ${config.author}`,
  description: `CV ${config.author} — ${config.tagline}. ${config.status}.`,
};

export default function ResumePage() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-6 py-32 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={config.avatar}
        alt={config.author}
        width={112}
        height={112}
        className="rounded-full border border-border"
      />
      <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">{config.author}</h1>
      <p className="mt-2 text-muted-foreground">{config.tagline}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {config.status} · {config.location}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={config.cv}
          target="_blank"
          className="inline-flex min-h-11 items-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
        >
          Download CV
        </Link>
        <Link
          href={`mailto:${config.email}`}
          className="inline-flex min-h-11 items-center rounded-full border border-border px-6 py-3 text-sm font-medium"
        >
          {config.email}
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-border px-6 py-3 text-sm font-medium"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </main>
  );
}
