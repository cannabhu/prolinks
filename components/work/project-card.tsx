import Link from "next/link";
import { ViewTransition } from "react";
import { MapPin } from "lucide-react";
import { ArrowButton } from "@/components/ui/arrow-button";
import { MediaImage } from "@/components/ui/media-image";
import { isTodo } from "@/lib/content";
import type { ProjectCardData } from "@/lib/work-filters";
import type { GeneratedMedia } from "@/types/content";

type ProjectCardProps = {
  project: ProjectCardData;
  cover: GeneratedMedia;
  /** Heading level for the title: h2 when the card sits directly under the page's h1. */
  headingAs?: "h2" | "h3";
  /** The page's LCP image: loads eagerly with high priority. At most one per page. */
  priority?: boolean;
  /** Override where the card is narrower than the work index grid (related work). */
  sizes?: string;
};

const WORK_GRID_SIZES = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw";

const badgeBase = "font-display text-sm font-bold uppercase rounded-full px-3 py-1";

export function ProjectCard({ project, cover, headingAs: Heading = "h3", priority = false, sizes = WORK_GRID_SIZES }: ProjectCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      transitionTypes={["nav-forward"]}
      className="group block rounded-2xl bg-base transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <ViewTransition name={`project-image-${project.slug}`} share="morph" default="none">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <MediaImage
          media={cover}
          priority={priority}
          sizes={sizes}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {project.status === "completed" ? (
          <span className={`absolute left-3 top-3 bg-surface text-ink ${badgeBase}`}>Completed</span>
        ) : null}
        {project.status === "ongoing" ? (
          <span className={`absolute left-3 top-3 bg-brand text-on-brand ${badgeBase}`}>Ongoing</span>
        ) : null}
        <div className="absolute bottom-3 right-3">
          <ArrowButton decorative />
        </div>
      </div>
      </ViewTransition>
      <div className="px-1 pb-2 pt-4">
        <Heading className="font-display text-xl font-extrabold uppercase leading-tight">{project.title}</Heading>
        {!isTodo(project.location) ? (
          <p className="mt-2 flex items-center gap-2 text-copy">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {project.location}
          </p>
        ) : null}
        <p className="mt-1 text-copy">
          <span className="capitalize">{project.sector}</span>
          {project.year !== null ? ` · ${project.year}` : null}
        </p>
      </div>
    </Link>
  );
}
