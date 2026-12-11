import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";
import { getProjectsByStatus } from "@/lib/projects";
import { CurrentWorkCard } from "./current-work-card";

export function CurrentWork() {
  // Newest first, projects with no year last, then by `number`.
  const ongoing = getProjectsByStatus("ongoing").toSorted(
    (a, b) => (b.year ?? -Infinity) - (a.year ?? -Infinity) || a.number - b.number,
  );
  if (ongoing.length === 0) return null;

  const firstIsWide = ongoing.length === 1 || ongoing.length % 2 === 1;

  return (
    <section
      id="current-work"
      aria-labelledby="current-work-heading"
      className="relative scroll-mt-16 md:scroll-mt-20 overflow-x-clip py-20 md:py-28"
    >
      <div className="relative max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading align="center" label="Projects" heading="Current work" id="current-work-heading" />
        <div className="relative mt-12 md:mt-16">
          <DotGrid cols={7} rows={6} className="absolute -top-6 -left-6 hidden md:block" />
          <div className="relative grid gap-4 md:grid-cols-2">
            {ongoing.map((project, index) => {
              const wide = index === 0 && firstIsWide;
              return (
                <Reveal key={project.slug} className={wide ? "md:col-span-2" : undefined}>
                  <CurrentWorkCard project={project} wide={wide} />
                </Reveal>
              );
            })}
          </div>
        </div>
        <div className="mt-10 flex justify-center">
          <TextLink href="/work">View all work</TextLink>
        </div>
      </div>
    </section>
  );
}
