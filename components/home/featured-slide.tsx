import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import { ArrowRight } from "lucide-react";
import { getCover } from "@/lib/media";
import type { Project } from "@/types/content";

export function FeaturedSlide({ project }: { project: Project }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      transitionTypes={["nav-forward"]}
      className="group relative block aspect-[16/10] md:aspect-[2/1] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-brand"
    >
      <MediaImage
        media={getCover(project.slug)}
        sizes="(min-width:768px) 46rem, 100vw"
        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/40 to-ink/20" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 pb-12 md:p-8 md:pb-12">
        <div>
          <p className="font-display text-xl font-medium uppercase text-base">{project.sector}</p>
          <p className="font-display text-2xl md:text-4xl font-extrabold uppercase leading-[0.95] text-base">
            {project.title}
          </p>
          <p className="text-base text-base/80">{project.location}</p>
        </div>
        <ArrowRight aria-hidden="true" className="size-4 shrink-0 mb-1 text-base transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
      </div>
    </Link>
  );
}
