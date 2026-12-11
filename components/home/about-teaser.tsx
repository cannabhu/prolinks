import { Counter } from "@/components/motion/counter";
import { ImageReveal } from "@/components/motion/image-reveal";
import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { MediaImage } from "@/components/ui/media-image";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";
import { homeContent } from "@/content/home";
import { getMediaPick } from "@/lib/media";
import { getCompany } from "@/lib/projects";

export function AboutTeaser() {
  const company = getCompany();
  const intro = company.intro[0];
  const image = getMediaPick(homeContent.aboutImage, "Home about");

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-16 md:scroll-mt-20 overflow-x-clip py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-3">
            {/* As in the template: the numeral is bigger than the square, so the "+" spills out of it,
                and the label sits under the square, overlapping its bottom edge. */}
            <div className="relative w-fit pb-2">
              <DotGrid cols={6} rows={8} className="absolute -left-12 top-10" />
              <div className="relative size-40 md:size-44 bg-brand">
                <Counter
                  value={company.yearsOfExperience}
                  suffix="+"
                  className="absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-6xl md:text-7xl font-extrabold text-on-brand"
                />
              </div>
              <p className="relative -mt-4 ml-10 font-display text-2xl font-extrabold uppercase leading-none text-ink">
                Years
                <br />
                experience
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-6 lg:col-span-5">
            <SectionHeading label="About us" heading={company.name} id="about-heading" />
            {intro ? (
              <Reveal>
                <p className="text-copy">{intro}</p>
              </Reveal>
            ) : null}
            <TextLink href="/about">Read more about us</TextLink>
          </div>
          {/* On lg the image runs past the container to the right edge of the viewport. */}
          <div className="lg:col-span-4 lg:-mr-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <ImageReveal className="aspect-[4/3] rounded-none">
              <MediaImage
                media={image}
                sizes="(min-width:1024px) 33vw, 100vw"
                className="size-full object-cover"
              />
            </ImageReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
