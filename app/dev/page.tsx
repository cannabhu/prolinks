// Development-only preview. A static 404 in production builds. Not linked from anywhere.

import { notFound } from "next/navigation";
import { ActionDemo } from "./action-demo";
import { ArrowButton } from "@/components/ui/arrow-button";
import { DotGrid } from "@/components/ui/dot-grid";
import { PillCta } from "@/components/ui/pill-cta";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";

import { MediaImage } from "@/components/ui/media-image";
import { getCompany, getProjects } from "@/lib/projects";
import { Counter } from "@/components/motion/counter";
import { ImageReveal } from "@/components/motion/image-reveal";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { getCover, getVideos } from "@/lib/media";
import { statSync } from "node:fs";
import path from "node:path";

// Temporary: file size for the video check below.
const videoMB = (src: string) =>
  (statSync(path.join(process.cwd(), "public", src)).size / 1024 / 1024).toFixed(1);

const swatches = [
  { utility: "bg-brand", className: "bg-brand text-on-brand" },
  { utility: "bg-ink", className: "bg-ink text-base" },
  { utility: "bg-copy", className: "bg-copy text-base" },
  { utility: "bg-copy-subtle", className: "bg-copy-subtle text-ink" },
  { utility: "bg-surface", className: "bg-surface text-ink" },
  { utility: "bg-base", className: "bg-base text-ink border border-ink/10" },
] as const;

export default function DevPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="max-w-7xl mx-auto px-5 md:px-8 py-20">
      <p className="font-display text-xl md:text-2xl font-medium uppercase tracking-tight">
        Token preview
      </p>
      <h1 className="font-display text-4xl md:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight">
        font-display
      </h1>

      <p className="mt-6 font-sans text-base md:text-lg leading-relaxed text-copy">
        font-sans · text-copy
      </p>

      <ul className="mt-12 grid grid-cols-2 md:grid-cols-3 gap-4">
        {swatches.map((swatch) => (
          <li
            key={swatch.utility}
            className={`${swatch.className} rounded-2xl h-32 p-4 flex items-end font-display font-bold`}
          >
            {swatch.utility}
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="mt-12 bg-brand text-on-brand rounded-full px-7 py-3.5 font-display font-bold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        bg-brand rounded-full
      </button>

      {/* UI patterns (spec 07). */}
      <section className="mt-20" aria-label="UI patterns">
        <p className="font-display text-xl md:text-2xl font-medium uppercase tracking-tight">
          UI patterns
        </p>

        <div className="mt-10 space-y-12">
          <SectionHeading label="Section label" heading="Section heading" />
          <SectionHeading label="Section label" heading="Section heading" align="center" />
          <div className="bg-ink rounded-2xl p-8">
            <SectionHeading label="Section label" heading="Section heading" invert />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-6">
          <ArrowButton href="/" label="Link right" />
          <ArrowButton href="/" label="Link left" direction="left" />
          <ActionDemo />
          <a
            href="#dev-card"
            id="dev-card"
            className="group relative flex h-24 w-48 items-end rounded-2xl bg-surface p-4 font-display font-bold uppercase"
          >
            Card
            <span className="absolute -right-3 -top-3">
              <ArrowButton decorative />
            </span>
          </a>
          <ArrowButton decorative direction="left" />
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-8">
          <DotGrid />
          <DotGrid cols={10} rows={3} />
          <TextLink href="/">Read more</TextLink>
          <PillCta href="/">Pill CTA</PillCta>
        </div>
      </section>

      {/* Cover check (spec 03). */}
      <ul className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-4">
        {getProjects().map((project) => (
          <li key={project.slug}>
            <MediaImage
              media={getCover(project.slug)}
              sizes="(min-width:768px) 33vw, 100vw"
              className="w-full h-auto rounded-2xl"
            />
            <p className="mt-2 font-display text-sm font-bold uppercase">{project.title}</p>
          </li>
        ))}
      </ul>

      {/* Video check (spec 04). */}
      <ul className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-4">
        {getProjects().flatMap((project) =>
          getVideos(project.slug).map((video) => (
            <li key={`${video.slug}/${video.name}`}>
              <video
                controls
                muted
                playsInline
                preload="metadata"
                poster={video.poster}
                src={video.src}
                aria-label={video.alt}
                width={video.width}
                height={video.height}
                className="w-full h-auto rounded-2xl bg-ink"
              />
              <p className="mt-2 font-display text-sm font-bold uppercase">
                {project.title} · {videoMB(video.src!)} MB
              </p>
            </li>
          )),
        )}
      </ul>

      {/* Motion demo (spec 06). */}
      <section className="mt-20" aria-label="Motion demo">
        <Reveal variant="mask" as="h2" text="Reveal demo" className="font-display text-4xl md:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight" />
        <Reveal as="p" className="mt-6 font-sans text-base md:text-lg text-copy">
          Fade-up paragraph one.
        </Reveal>
        <Reveal as="p" delay={0.1} className="mt-4 font-sans text-base md:text-lg text-copy">
          Fade-up paragraph two.
        </Reveal>

        <div className="h-[60vh]" aria-hidden="true" />
        <ImageReveal className="rounded-2xl aspect-[4/3]">
          <MediaImage
            media={getCover("westgate-mall")}
            sizes="(min-width:768px) 50vw, 100vw"
            className="size-full object-cover"
          />
        </ImageReveal>

        <div className="h-[40vh]" aria-hidden="true" />
        <Parallax className="rounded-2xl aspect-[16/9]">
          <MediaImage
            media={getCover("sidi-ayokas-place")}
            sizes="(min-width:768px) 50vw, 100vw"
            className="size-full object-cover"
          />
        </Parallax>

        <div className="h-[40vh]" aria-hidden="true" />
        <p className="font-display text-6xl font-extrabold">
          <Counter value={getCompany().founded} />
        </p>
        <div className="h-[80vh]" aria-hidden="true" />
      </section>
    </div>
  );
}
