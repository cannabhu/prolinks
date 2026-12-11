import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/motion/page-transition";
import { CaseStudy } from "@/components/work/case-study";
import { ContactBand } from "@/components/ui/contact-band";
import { ProjectGallery } from "@/components/work/project-gallery";
import { ProjectHero } from "@/components/work/project-hero";
import { ProjectVideos } from "@/components/work/project-videos";
import { RelatedWork } from "@/components/work/related-work";
import { getProject, getProjects } from "@/lib/projects";
import { getCaseStudyImage } from "@/lib/project-media";
import { getOgImage, hasCaseStudy, pageMetadata, projectDescription } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: projectDescription(project),
    path: `/work/${project.slug}`,
    image: getOgImage(project.slug),
    noindex: !hasCaseStudy(project),
  });
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <PageTransition>
      <ProjectHero project={project} />
      <CaseStudy project={project} image={getCaseStudyImage(project.slug)} />
      <ProjectGallery project={project} />
      <ProjectVideos project={project} />
      <RelatedWork project={project} />
      <ContactBand id="project-contact" />
    </PageTransition>
  );
}
