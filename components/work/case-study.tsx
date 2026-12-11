import { Reveal } from "@/components/motion/reveal";
import { ImageReveal } from "@/components/motion/image-reveal";
import { MediaImage } from "@/components/ui/media-image";
import { SectionHeading } from "@/components/ui/section-heading";
import { isTodo } from "@/lib/content";
import type { GeneratedMedia, Project } from "@/types/content";

type CaseStudyProps = { project: Project; image?: GeneratedMedia };

export function CaseStudy({ project, image }: CaseStudyProps) {
  const blocks = [
    { heading: "Location and Project Type", copy: project.overview },
    { heading: "Prolinks’ Role and Scope of Work", copy: project.scope },
    { heading: "The Brief or Challenge", copy: project.brief },
    { heading: "Design and Construction Process", copy: project.process },
  ].filter((block) => !isTodo(block.copy));

  if (blocks.length === 0) return null;

  return (
    <section aria-labelledby="case-study-heading" className="py-12 md:py-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading label="Project" heading="Case study" id="case-study-heading" />
        <div className={`mt-10 ${image ? "lg:grid lg:grid-cols-12 lg:gap-12" : ""}`}>
          <div className={`space-y-10 ${image ? "lg:col-span-7" : "max-w-3xl"}`}>
            {blocks.map((block) => (
              <div key={block.heading}>
                <h3 className="font-display text-xl font-extrabold uppercase text-ink">{block.heading}</h3>
                <Reveal as="p" className="mt-3 text-base leading-relaxed text-copy md:text-lg">
                  {block.copy}
                </Reveal>
              </div>
            ))}
          </div>
          {image ? (
            <div className="mt-10 lg:col-span-5 lg:mt-0 lg:sticky lg:top-28 lg:self-start">
              <ImageReveal className="aspect-[4/5] rounded-xl">
                <MediaImage
                  media={image}
                  sizes="(min-width:1024px) 40vw, 100vw"
                  className="size-full object-cover"
                />
              </ImageReveal>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
