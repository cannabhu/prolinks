import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCompany } from "@/lib/projects";

export function Approach() {
  const company = getCompany();

  return (
    <section aria-labelledby="approach-heading" className="bg-surface py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="max-w-3xl">
          <SectionHeading label="How we work" heading="Our approach" id="approach-heading" />
          <div className="mt-6 flex flex-col gap-5">
            {company.approach.map((paragraph) => (
              <Reveal key={paragraph}>
                <p className="text-copy text-base md:text-lg leading-relaxed">{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
