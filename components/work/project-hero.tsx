import Link from "next/link";
import { ViewTransition } from "react";
import { Building2, Calendar, ChevronLeft, Landmark, MapPin } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Carousel } from "@/components/ui/carousel";
import { DotGrid } from "@/components/ui/dot-grid";
import { MediaImage } from "@/components/ui/media-image";
import { isTodo } from "@/lib/content";
import { getHeroSlides } from "@/lib/project-media";
import type { Project } from "@/types/content";

type ProjectHeroProps = { project: Project };

function getDateLine(project: Project): string | null {
  if (project.year === null) return null;
  if (project.status === "ongoing") return `${project.year} – Present`;
  if (project.status === "completed") return `Completed ${project.year}`;
  return null;
}

export function ProjectHero({ project }: ProjectHeroProps) {
  const slides = getHeroSlides(project.slug);
  const dateLine = getDateLine(project);
  const meta = [
    !isTodo(project.location) ? { Icon: MapPin, text: project.location, capitalize: false } : null,
    { Icon: Building2, text: project.sector, capitalize: true },
    dateLine ? { Icon: Calendar, text: dateLine, capitalize: false } : null,
    project.funding && !isTodo(project.funding)
      ? { Icon: Landmark, text: project.funding, capitalize: false }
      : null,
  ].filter((line) => line !== null);

  return (
    <section aria-labelledby="project-title" className="overflow-x-clip pb-12 md:pb-20">
      <div className="md:grid md:grid-cols-12 md:items-center">
        <div className="md:col-span-7 md:-ml-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <Carousel variant="brand" label="Project photos">
            {slides.map((slide, index) => {
              const frame = (
                <div
                  key={slide.name}
                  className="relative aspect-[4/3] md:aspect-auto md:h-[min(72vh,620px)]"
                >
                  <MediaImage
                    media={slide}
                    sizes="(min-width:768px) 58vw, 100vw"
                    priority={index === 0}
                    className="size-full object-cover"
                  />
                </div>
              );
              return index === 0 ? (
                <ViewTransition
                  key={slide.name}
                  name={`project-image-${project.slug}`}
                  share="morph"
                  default="none"
                >
                  {frame}
                </ViewTransition>
              ) : (
                frame
              );
            })}
          </Carousel>
        </div>
        <div className="relative px-5 pt-6 md:col-span-5 md:px-8 md:pt-0">
          <DotGrid cols={8} rows={5} className="absolute right-5 top-0 hidden md:right-8 md:block" />
          <Link
            href="/work"
            transitionTypes={["nav-back"]}
            className="relative inline-flex min-h-11 items-center gap-1 font-display font-bold uppercase text-copy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
            Back
          </Link>
          <Reveal
            variant="mask"
            as="h1"
            immediate
            id="project-title"
            text={project.title}
            className="relative mt-4 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-tight md:text-4xl xl:text-5xl"
          />
          {!isTodo(project.subtitle) ? (
            <p className="relative mt-3 font-display font-bold uppercase tracking-[0.12em] text-copy">
              {project.subtitle}
            </p>
          ) : null}
          <ul className="relative mt-6 space-y-3 text-ink">
            {meta.map(({ Icon, text, capitalize }) => (
              <li key={text} className="flex items-start gap-3">
                <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                <span className={capitalize ? "capitalize" : undefined}>{text}</span>
              </li>
            ))}
          </ul>
          {!isTodo(project.roles) ? (
            <ul className="relative mt-6 flex flex-wrap gap-2">
              {project.roles.map((role) => (
                <li
                  key={role}
                  className="rounded-full bg-surface px-4 py-2 font-display text-sm font-bold uppercase"
                >
                  {role}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}
