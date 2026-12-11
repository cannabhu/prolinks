import type { Metadata } from "next";
import { ContactCard } from "@/components/contact/contact-card";
import { OfficeCard } from "@/components/contact/office-card";
import { UnsetNotice } from "@/components/contact/unset-notice";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { DotGrid } from "@/components/ui/dot-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";
import { directionsHref, getContactActions } from "@/lib/contact-links";
import { navLinks } from "@/content/navigation";
import { getCompany, getSiteConfig } from "@/lib/projects";
import { getOgImage, joinList, pageMetadata } from "@/lib/seo";

const COLUMNS = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" } as const;

export function generateMetadata(): Metadata {
  const labels = getContactActions().map((action) => action.label.toLowerCase());
  const name = getCompany().name;
  return pageMetadata({
    title: navLinks.find((link) => link.href === "/contact")?.label ?? "Contact",
    description: labels.length > 0 ? `Contact ${name} by ${joinList(labels)}.` : `Contact ${name}.`,
    path: "/contact",
    image: getOgImage("default"),
  });
}

export default function ContactPage() {
  const actions = getContactActions();
  const site = getSiteConfig();
  const hasAddress = directionsHref(site.address) !== null;
  const hasSocials = site.socials.length > 0;
  const nothing = actions.length === 0 && !hasAddress && !hasSocials;
  const columns = COLUMNS[Math.min(3, Math.max(1, actions.length)) as 1 | 2 | 3];

  return (
    <PageTransition>
    <div className="relative max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28">
      <DotGrid cols={6} rows={6} className="absolute right-5 top-16 -z-10 hidden md:block md:right-8" />
      <SectionHeading as="h1" label="Contact" heading="Get in touch" />

      <div className="mt-10 md:mt-14 flex flex-col gap-8">
        {actions.length > 0 && (
          <ul className={`grid grid-cols-1 gap-4 md:gap-6 ${columns}`}>
            {actions.map((action) => (
              <Reveal key={action.kind} as="li" className="flex flex-col [&>*]:flex-1">
                <ContactCard action={action} />
              </Reveal>
            ))}
          </ul>
        )}

        {hasAddress && <OfficeCard address={site.address} />}

        {hasSocials && (
          <ul className="flex flex-wrap gap-x-6">
            {site.socials.map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-display font-bold uppercase text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        <UnsetNotice />

        {nothing && (
          <div className="rounded-2xl bg-surface p-8 text-copy">
            Contact details are not available yet.
          </div>
        )}

        <div>
          <TextLink href="/work">View our work</TextLink>
        </div>
      </div>
    </div>
    </PageTransition>
  );
}
