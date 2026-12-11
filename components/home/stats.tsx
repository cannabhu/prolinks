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
            <DotGrid cols={4} rows={5} className="absolute -top-10 right-0 hidden md:block" />
            <dl className="relative grid grid-cols-2 md:grid-cols-4">
              {stats.map((stat, index) => (
                <Reveal
                  key={stat.label}
                  delay={Math.min(index * 0.06, 0.4)}
                  className={`aspect-square flex flex-col-reverse justify-center p-4 ${index % 2 === 0 ? "bg-surface text-ink" : "bg-brand text-on-brand"}`}
                >
                  <dt className="font-display text-sm font-bold uppercase">{stat.label}</dt>
                  <dd>
                    <Counter
                      value={stat.value}
                      suffix={stat.suffix}
                      className="font-display text-4xl md:text-5xl font-extrabold"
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
