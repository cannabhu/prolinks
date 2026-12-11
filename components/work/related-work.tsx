import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProjectCard } from "@/components/work/project-card";
import { getCover } from "@/lib/media";
import { getRelatedProjects } from "@/lib/projects";
import type { Project } from "@/types/content";

export function RelatedWork({ project }: { project: Project }) {
  const related = getRelatedProjects(project.slug, 3).map((item) => ({
    project: item,
    cover: getCover(item.slug),
  }));
  if (related.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="py-12 md:py-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8 lg:grid lg:grid-cols-12 lg:gap-8">
        <div className="relative mb-10 lg:col-span-3 lg:mb-0">
          <DotGrid cols={6} rows={6} className="absolute -left-2 -top-6 -z-10" />
          <SectionHeading label="Projects" heading="Related work" id="related-heading" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-9">
          {related.map((item) => (
            <Reveal key={item.project.slug}>
              <ProjectCard
                project={item.project}
                cover={item.cover}
                sizes="(min-width:1024px) 22vw, (min-width:640px) 29vw, 100vw"
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
