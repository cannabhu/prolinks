import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import { ArrowButton } from "@/components/ui/arrow-button";
import { MediaImage } from "@/components/ui/media-image";
import { getCover } from "@/lib/media";
import type { Project } from "@/types/content";

type CurrentWorkCardProps = { project: Project; wide?: boolean };

export function CurrentWorkCard({ project, wide = false }: CurrentWorkCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      transitionTypes={["nav-forward"]}
      className={`group relative block overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
        wide ? "aspect-[16/9] md:aspect-[21/9]" : "aspect-[16/10]"
      }`}
    >
      <MediaImage
        media={getCover(project.slug)}
        sizes={wide ? "100vw" : "(min-width:768px) 50vw, 100vw"}
        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div className="absolute bottom-4 left-4 right-4 md:right-auto md:max-w-md rounded-2xl bg-base p-5 shadow-xl flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-xl md:text-2xl font-extrabold uppercase leading-[0.95]">
            {project.title}
          </p>
          <p className="mt-2 flex items-center gap-2 text-copy text-base">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {project.location}
          </p>
          {project.year !== null ? (
            <p className="mt-1 flex items-center gap-2 text-copy text-base">
              <Calendar className="size-4 shrink-0" aria-hidden="true" />
              {`${project.year} – Present`}
            </p>
          ) : null}
        </div>
        <ArrowButton decorative />
      </div>
    </Link>
  );
}
