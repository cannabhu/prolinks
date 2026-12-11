import { ContactLink } from "@/components/layout/contact-link";
import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { PillCta } from "@/components/ui/pill-cta";
import { SectionHeading } from "@/components/ui/section-heading";
import { getContactActions } from "@/lib/contact-links";

export function ContactBand({ id }: { id: string }) {
  const actions = getContactActions();

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-16 md:scroll-mt-20 pb-28 md:pb-32 pt-8"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-ink p-8 md:p-16">
          <DotGrid cols={7} rows={6} className="absolute top-4 right-4 hidden md:block" />
          <div className="relative">
            <SectionHeading invert label="Get in touch" heading="Start a project" id={`${id}-heading`} />
            <Reveal className="mt-8 flex flex-wrap gap-3">
              {actions.length > 0 ? (
                actions.map((action) => (
                  <ContactLink key={action.kind} action={action} variant="pill" tone="ink" className="focus-visible:outline-brand!" />
                ))
              ) : (
                <PillCta href="/contact" className="focus-visible:outline-brand!">Contact us</PillCta>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
