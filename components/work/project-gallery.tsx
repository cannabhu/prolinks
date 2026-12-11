import { SectionHeading } from "@/components/ui/section-heading";
import { Gallery } from "@/components/work/gallery";
import { getGalleryImages, getProgressImages } from "@/lib/project-media";
import type { Project } from "@/types/content";

const sectionClass = "py-12 md:py-20";
const innerClass = "mx-auto max-w-7xl px-5 md:px-8";

export function ProjectGallery({ project }: { project: Project }) {
  const gallery = getGalleryImages(project.slug);
  const progress = getProgressImages(project.slug);

  return (
    <>
      {gallery.length > 0 ? (
        <section aria-labelledby="gallery-heading" className={sectionClass}>
          <div className={innerClass}>
            <SectionHeading label="Project" heading="Gallery" id="gallery-heading" />
            <div className="mt-10">
              <Gallery images={gallery} layout="mosaic" label={`${project.title} gallery`} />
            </div>
          </div>
        </section>
      ) : null}
      {progress.length > 0 ? (
        <section aria-labelledby="progress-heading" className={sectionClass}>
          <div className={innerClass}>
            <SectionHeading label="Project" heading="Process of construction" id="progress-heading" />
            <div className="mt-10">
              <Gallery images={progress} layout="grid" label={`${project.title} construction photos`} />
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
