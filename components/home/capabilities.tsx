import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCompany } from "@/lib/projects";
import { capabilityIcon } from "./capability-icons";

export function Capabilities() {
  const company = getCompany();
  const lead = company.whatWeDo[0];

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative scroll-mt-16 md:scroll-mt-20 overflow-x-clip py-20 md:py-28"
    >
      {/* Decorative dots, like the template. */}
      <DotGrid cols={8} rows={5} className="absolute bottom-6 right-4 hidden md:block md:right-16" />
      <div className="relative max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <SectionHeading label="Services" heading="Our capabilities" id="capabilities-heading" />
          </div>
          {lead ? (
            <Reveal className="lg:col-span-5">
              <p className="text-copy">{lead}</p>
            </Reveal>
          ) : null}
        </div>
        <ul className="mt-12 md:mt-16 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {company.capabilities.map((name, index) => {
            const Icon = capabilityIcon(name);
            return (
              <Reveal key={name} as="li" delay={index * 0.08} className="group flex flex-col items-start gap-5 rounded-2xl p-5 md:p-6 transition-shadow duration-300 motion-reduce:transition-none hover:bg-base hover:shadow-xl">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand">
                  <Icon className="size-6 text-on-brand" aria-hidden="true" />
                </span>
                <span className="font-display text-lg md:text-xl font-extrabold uppercase tracking-tight leading-tight text-ink">
                  {name}
                </span>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
