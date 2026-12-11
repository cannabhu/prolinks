import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/page-transition";
import { DotGrid } from "@/components/ui/dot-grid";
import { SectionHeading } from "@/components/ui/section-heading";
import { WorkIndex } from "@/components/work/work-index";
import { navLinks } from "@/content/navigation";
import { getCompany, getProjects } from "@/lib/projects";
import { getOgImage, joinList, pageMetadata } from "@/lib/seo";
import { getWorkItems } from "@/lib/work";

export function generateMetadata(): Metadata {
  const projects = getProjects();
  const sectors = [...new Set(projects.map((project) => project.sector))];
  return pageMetadata({
    title: navLinks.find((link) => link.href === "/work")?.label ?? "Work",
    description: `Browse ${projects.length} projects across ${joinList(sectors)} sectors by ${getCompany().name}.`,
    path: "/work",
    image: getOgImage("default"),
  });
}

export default function WorkPage() {
  return (
    <PageTransition>
    <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <DotGrid cols={6} rows={6} className="absolute left-2 top-10 -z-10 md:left-6 md:top-16" />
      <div className="mb-10 md:mb-14">
        <SectionHeading as="h1" label="Projects" heading="Our work" />
      </div>
      <WorkIndex items={getWorkItems()} />
    </div>
    </PageTransition>
  );
}
