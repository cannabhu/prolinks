import { Counter } from "@/components/motion/counter";
import { ImageReveal } from "@/components/motion/image-reveal";
import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { MediaImage } from "@/components/ui/media-image";
import { homeContent } from "@/content/home";
import { getSiteStats } from "@/lib/home";
import { getMediaPick } from "@/lib/media";

export function Stats() {
  const stats = getSiteStats();
  const image = getMediaPick(homeContent.statsImage, "Home stats");

  return (
    <section
      id="stats"
      aria-label="Prolinks in numbers"
      className="scroll-mt-16 md:scroll-mt-20 overflow-x-clip py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* On lg the photo runs past the container to the left edge of the viewport. */}
          <div className="lg:col-span-5 lg:-ml-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <ImageReveal className="aspect-[4/3] rounded-none">
              <MediaImage
                media={image}
                sizes="(min-width:1024px) 40vw, 100vw"
                className="size-full object-cover"
              />
            </ImageReveal>
          </div>
          <div className="relative lg:col-span-7">
            <DotGrid cols={12} rows={4} className="absolute -top-16 right-0 hidden md:block" />
            {/*
              As in the template: a small square tile per stat, with gaps between them. The
              number and label start inside the square and run past its right edge onto white,
              so the text is ink on both fills. The square is a ::before, keeping dt/dd direct
              children of the dl's group div.
            */}
            <dl className="relative grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 lg:gap-x-6 xl:gap-x-8">
              {stats.map((stat, index) => (
                <Reveal
                  key={stat.label}
                  delay={Math.min(index * 0.06, 0.4)}
                  className={`relative isolate flex aspect-[4/3] flex-col justify-center pl-[15%] text-ink before:absolute before:inset-y-0 before:left-0 before:-z-10 before:w-3/4 ${index % 2 === 0 ? "before:bg-surface" : "before:bg-brand"}`}
                >
                  {/* Two lines reserved for every label, so the numbers line up across tiles. */}
                  <dt className="min-h-[2lh] font-display text-sm font-bold uppercase leading-tight">
                    {stat.label}
                  </dt>
                  <dd className="order-first">
                    <Counter
                      value={stat.value}
                      suffix={stat.suffix}
                      className="font-display text-4xl font-extrabold leading-none md:text-5xl lg:text-4xl xl:text-5xl"
                    />
                  </dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
