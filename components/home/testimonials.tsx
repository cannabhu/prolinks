import { Reveal } from "@/components/motion/reveal";
import { Carousel } from "@/components/ui/carousel";
import { SectionHeading } from "@/components/ui/section-heading";
import { getTestimonialsToShow } from "@/lib/home";

export function Testimonials() {
  const items = getTestimonialsToShow();
  if (items.length === 0) return null;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="scroll-mt-16 md:scroll-mt-20 py-20 md:py-28"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading
          align="center"
          label="Testimonials"
          heading="Client reviews"
          id="testimonials-heading"
        />
        <Reveal className="mt-12 md:mt-16">
          <Carousel
            tone="dark"
            label="Client reviews"
            controls={items.length > 1}
            className="max-w-3xl mx-auto pb-12"
          >
            {items.map((item, index) => (
              <figure
                key={index}
                className="rounded-2xl bg-base shadow-xl p-8 md:p-12 mx-5 md:mx-14 text-center"
              >
                <blockquote className="text-copy text-lg md:text-xl leading-relaxed">
                  {item.quote}
                </blockquote>
                <figcaption className="mt-6">
                  <p className="font-display text-xl font-extrabold uppercase text-ink">{item.name}</p>
                  <p className="text-copy">{item.role}</p>
                </figcaption>
              </figure>
            ))}
          </Carousel>
        </Reveal>
      </div>
    </section>
  );
}
