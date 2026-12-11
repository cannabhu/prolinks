import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCompany } from "@/lib/projects";

export function WhatWeDo() {
  const company = getCompany();

  return (
    <section aria-labelledby="what-we-do-heading" className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <SectionHeading label="Services" heading="What we do" id="what-we-do-heading" />
          </div>
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-5">
              {company.whatWeDo.map((paragraph) => (
                <Reveal key={paragraph}>
                  <p className="text-copy text-base md:text-lg leading-relaxed">{paragraph}</p>
                </Reveal>
              ))}
            </div>
            <Reveal>
              <h3 className="mt-10 font-display text-xl font-extrabold uppercase text-ink">Capabilities</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {company.capabilities.map((capability) => (
                  <li key={capability} className="flex items-center gap-3">
                    <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-brand" />
                    <span className="text-ink font-medium capitalize">{capability}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal>
              <h3 className="mt-10 font-display text-xl font-extrabold uppercase text-ink">Sectors</h3>
              <ul className="mt-4 flex flex-wrap gap-3">
                {company.sectorsServed.map((sector) => (
                  <li
                    key={sector}
                    className="rounded-full bg-surface px-4 py-2 font-display text-sm font-bold uppercase text-ink"
                  >
                    {sector}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
