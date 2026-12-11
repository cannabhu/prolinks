import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { MediaImage } from "@/components/ui/media-image";
import { SectionHeading } from "@/components/ui/section-heading";
import { aboutPageContent } from "@/content/about";
import { getMediaPick } from "@/lib/media";
import { getCompany } from "@/lib/projects";

export function AboutIntro() {
  const company = getCompany();
  const banner = getMediaPick(aboutPageContent.bannerImage, "About banner");

  return (
    <section aria-labelledby="about-heading" className="overflow-x-clip pt-16 md:pt-24">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="relative">
          <DotGrid cols={7} rows={6} className="absolute -top-4 right-0 -z-10 hidden md:block" />
          <SectionHeading as="h1" label="About us" heading={company.name} id="about-heading" />
        </div>
        <p className="mt-6 font-display text-xl md:text-2xl font-bold uppercase tracking-tight text-ink">
          {company.tagline}
        </p>
        <div className="mt-6 flex max-w-3xl flex-col gap-5">
          {company.intro.map((paragraph) => (
            <Reveal key={paragraph}>
              <p className="text-copy text-base md:text-lg leading-relaxed">{paragraph}</p>
            </Reveal>
          ))}
        </div>
      </div>
      <Parallax className="mt-12 aspect-[21/9] md:aspect-[3/1]">
        <MediaImage media={banner} priority sizes="100vw" className="size-full object-cover" />
      </Parallax>
    </section>
  );
}
