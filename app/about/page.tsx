import type { Metadata } from "next";
import { AboutIntro } from "@/components/about/about-intro";
import { Approach } from "@/components/about/approach";
import { TeamSection } from "@/components/about/team-section";
import { WhatWeDo } from "@/components/about/what-we-do";
import { PageTransition } from "@/components/motion/page-transition";
import { ContactBand } from "@/components/ui/contact-band";
import { navLinks } from "@/content/navigation";
import { getCompany } from "@/lib/projects";
import { getOgImage, pageMetadata, truncate } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: navLinks.find((link) => link.href === "/about")?.label ?? "About",
    description: truncate(getCompany().intro[0] ?? ""),
    path: "/about",
    image: getOgImage("default"),
  });
}

export default function AboutPage() {
  return (
    <PageTransition>
      <AboutIntro />
      <WhatWeDo />
      <Approach />
      <TeamSection />
      <ContactBand id="about-contact" />
    </PageTransition>
  );
}
