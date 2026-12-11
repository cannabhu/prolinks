import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { AboutTeaser } from "@/components/home/about-teaser";
import { Capabilities } from "@/components/home/capabilities";
import { Clients } from "@/components/home/clients";
import { ContactCta } from "@/components/home/contact-cta";
import { CurrentWork } from "@/components/home/current-work";
import { PageTransition } from "@/components/motion/page-transition";
import { Hero } from "@/components/home/hero";
import { PreviousWork } from "@/components/home/previous-work";
import { homeSections } from "@/components/home/sections";
import { SectionPlaceholder } from "@/components/home/section-placeholder";
import { Sectors } from "@/components/home/sectors";
import { Stats } from "@/components/home/stats";
import { Testimonials } from "@/components/home/testimonials";
import { JsonLd } from "@/components/seo/json-ld";
import { getCompany } from "@/lib/projects";
import { getOgImage, pageMetadata } from "@/lib/seo";
import { getOrganizationJsonLd } from "@/lib/structured-data";

export function generateMetadata(): Metadata {
  const company = getCompany();
  return pageMetadata({
    title: { absolute: company.name },
    description: `${company.tagline} ${company.strapline}`,
    path: "/",
    image: getOgImage("default"),
  });
}

// Later specs add their sections here. `homeSections` stays the source of order and ids.
const implemented: Record<string, ReactNode> = {
  hero: <Hero />,
  capabilities: <Capabilities />,
  about: <AboutTeaser />,
  sectors: <Sectors />,
  "current-work": <CurrentWork />,
  "previous-work": <PreviousWork />,
  stats: <Stats />,
  testimonials: <Testimonials />,
  clients: <Clients />,
  "contact-cta": <ContactCta />,
};

export default function HomePage() {
  return (
    <PageTransition>
      <JsonLd data={getOrganizationJsonLd()} />
      {homeSections.map((section) => (
        <Fragment key={section.id}>
          {implemented[section.id] ?? <SectionPlaceholder {...section} />}
        </Fragment>
      ))}
    </PageTransition>
  );
}
