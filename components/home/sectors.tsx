import { Reveal } from "@/components/motion/reveal";
import { ArrowButton } from "@/components/ui/arrow-button";
import { SectionHeading } from "@/components/ui/section-heading";
import { sectorImages } from "@/content/home";
import { getMediaPick } from "@/lib/media";
import { getProjectsBySector } from "@/lib/projects";
import type { Sector } from "@/types/content";
import { SectorCard } from "./sector-card";

const sectors: readonly Sector[] = ["residential", "commercial", "institutional"];

export function Sectors() {
  return (
    <section
      id="sectors"
      aria-labelledby="sectors-heading"
      className="scroll-mt-16 md:scroll-mt-20 py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading label="Sectors" heading="Sectors we serve" id="sectors-heading" />
        <ul className="mt-12 md:mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {sectors.map((sector, index) => {
            return (
              <Reveal key={sector} as="li" delay={index * 0.08}>
                <SectorCard
                  sector={sector}
                  count={getProjectsBySector(sector).length}
                  image={getMediaPick(sectorImages[sector], `Sector ${sector}`)}
                />
              </Reveal>
            );
          })}
          <Reveal as="li" delay={sectors.length * 0.08} className="flex flex-col items-start gap-3 lg:justify-end lg:pb-2">
            <p className="font-display font-bold uppercase text-copy">View all</p>
            <ArrowButton href="/work" label="View all projects" />
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
