import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { MediaImage } from "@/components/ui/media-image";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";
import { getPreviousWorkTiles } from "@/lib/home";

// Column spans from `md` (6-column grid), by tile index. Repeats if there are more tiles.
// The first tile also spans both columns on mobile.
const SPANS = [
  "col-span-2 md:col-span-4",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-3",
  "md:col-span-3",
] as const;

export function PreviousWork() {
  const tiles = getPreviousWorkTiles();
  if (tiles.length === 0) return null;

  return (
    <section
      id="previous-work"
      aria-labelledby="previous-work-heading"
      className="scroll-mt-16 md:scroll-mt-20 overflow-x-clip py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="relative flex flex-col items-start gap-6 lg:col-span-4">
            <DotGrid cols={5} rows={5} className="absolute -top-8 -left-6 -z-10" />
            <SectionHeading label="Projects" heading="Previous work" id="previous-work-heading" />
            <TextLink href="/work">View all projects</TextLink>
          </div>
          {/* On lg the mosaic runs past the container to the right edge of the viewport. */}
          <div className="lg:col-span-8 lg:-mr-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <div className="grid grid-cols-2 gap-0 md:grid-cols-6 auto-rows-[9rem] md:auto-rows-[11rem]">
              {tiles.map(({ project, media }, index) => (
                <Reveal
                  key={`${project.slug}-${media.name}`}
                  delay={Math.min(index * 0.06, 0.4)}
                  className={SPANS[index % SPANS.length]}
                >
                  <Link
                    href={`/work/${project.slug}`}
                    transitionTypes={["nav-forward"]}
                    aria-label={project.title}
                    className="group relative block size-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-brand"
                  >
                    <MediaImage
                      media={media}
                      sizes="(min-width:1024px) 40vw, 50vw"
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent p-4 pt-10 font-display text-sm font-bold uppercase text-base opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                      {project.title}
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
