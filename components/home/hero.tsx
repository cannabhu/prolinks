import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { Carousel } from "@/components/ui/carousel";
import { DotGrid } from "@/components/ui/dot-grid";
import { MediaImage } from "@/components/ui/media-image";
import { PillCta } from "@/components/ui/pill-cta";
import { homeContent } from "@/content/home";
import { getMediaPick } from "@/lib/media";
import { getCompany, getFeaturedProjects } from "@/lib/projects";
import { FeaturedSlide } from "./featured-slide";

export function Hero() {
  const company = getCompany();
  const heroImage = getMediaPick(homeContent.heroImage, "Home hero");
  const featured = getFeaturedProjects();

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="relative scroll-mt-16 md:scroll-mt-20 overflow-x-clip pb-20 md:pb-28"
    >
      {/* Decorative brand mark behind the image and text, like the large "C" in the template. */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 top-8 md:top-0 -translate-x-1/2 font-display text-[24rem] md:text-[38rem] font-extrabold leading-none text-surface"
      >
        P
      </span>
      <div className="md:grid md:grid-cols-2 md:items-center">
        {/* LCP image: no reveal, opacity or clip-path animation here. */}
        <Parallax className="h-[52vh] md:h-[min(80vh,720px)]">
          <MediaImage
            media={heroImage}
            priority
            transparent={heroImage.homeOnly === true}
            sizes="(min-width:768px) 50vw, 100vw"
            className="size-full object-contain object-left"
          />
        </Parallax>
        {/* md:pb-48 reserves room for the carousel's md:-mt-40 overlap, so it never covers the CTA. */}
        <div className="relative px-5 py-10 md:px-12 md:pt-0 md:pb-48">
          <DotGrid cols={6} rows={5} className="absolute -top-6 right-5 hidden md:block" />
          <div className="relative flex flex-col items-start gap-5">
            <Reveal
              variant="mask"
              as="h1"
              immediate
              text={company.tagline}
              className="font-display text-4xl sm:text-5xl xl:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight"
            />
            <Reveal
              as="p"
              immediate
              delay={0.3}
              className="font-display text-lg md:text-xl font-bold uppercase tracking-[0.18em] text-copy"
            >
              {company.strapline}
            </Reveal>
            <PillCta href="/work">View our work</PillCta>
          </div>
        </div>
      </div>
      <div className="relative z-10 mx-auto max-w-3xl px-5 md:-mt-40">
        <div className="relative rounded-2xl bg-base shadow-xl overflow-hidden">
          <Carousel label="Featured projects">
            {featured.map((project) => (
              <FeaturedSlide key={project.slug} project={project} />
            ))}
          </Carousel>
        </div>
        <DotGrid
          cols={5}
          rows={6}
          className="absolute -bottom-10 -right-2 hidden md:block pointer-events-none"
        />
      </div>
    </section>
  );
}
