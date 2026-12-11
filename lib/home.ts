import { previousWorkImages } from "@/content/home";
import { getMedia } from "@/lib/media";
import { isTodo } from "@/lib/content";
import { getCompany, getProject, getProjects, getSiteConfig } from "@/lib/projects";
import type { GeneratedMedia, Project, Testimonial } from "@/types/content";

/**
 * Resolves the mosaic images. Editors can change a project's status or remove an image in Sanity,
 * so a tile whose project is gone, isn't `completed`, or whose image is missing is skipped with a
 * build warning instead of failing the build.
 */
export function getPreviousWorkTiles(): { project: Project; media: GeneratedMedia }[] {
  return previousWorkImages.flatMap(({ slug, name }) => {
    const project = getProject(slug);
    const skip = (reason: string) => {
      console.warn(`Previous work tile ${slug}/${name} skipped: ${reason}`);
      return [];
    };
    if (!project) return skip(`no project "${slug}"`);
    if (project.status !== "completed") return skip(`status is "${project.status}", not "completed"`);
    const media = getMedia(slug).find((item) => item.name === name && item.role !== "video");
    if (!media) return skip("image not found");
    return [{ project, media }];
  });
}

export function getSiteStats(): { label: string; value: number; suffix?: string }[] {
  const company = getCompany();
  const projects = getProjects();
  return [
    { label: "Years experience", value: company.yearsOfExperience, suffix: "+" },
    { label: "Established", value: company.founded },
    { label: "Projects", value: projects.length },
    { label: "Sectors", value: new Set(projects.map((p) => p.sector)).size },
  ];
}

/** Empty when `flags.showTestimonials` is off. Throws when it is on but the content is not ready. */
export function getTestimonialsToShow(): Testimonial[] {
  const site = getSiteConfig();
  if (!site.flags.showTestimonials) return [];
  if (site.testimonials.length === 0) {
    throw new Error(
      "flags.showTestimonials is true but site.testimonials is empty. Add testimonials in content/site.ts or set the flag to false.",
    );
  }
  site.testimonials.forEach((t, i) => {
    for (const field of ["quote", "name", "role"] as const) {
      if (isTodo(t[field])) {
        throw new Error(
          `site.testimonials[${i}].${field} is "TODO". Fill it in content/site.ts or set flags.showTestimonials to false.`,
        );
      }
    }
  });
  return site.testimonials;
}

/** Empty when `flags.showClientLogos` is off. Throws when it is on but the content is not ready. */
export function getClientNamesToShow(): string[] {
  const site = getSiteConfig();
  if (!site.flags.showClientLogos) return [];
  if (site.clientNames.length === 0) {
    throw new Error(
      "flags.showClientLogos is true but site.clientNames is empty. Add names in content/site.ts or set the flag to false.",
    );
  }
  site.clientNames.forEach((name, i) => {
    if (isTodo(name)) {
      throw new Error(
        `site.clientNames[${i}] is "TODO". Fill it in content/site.ts or set flags.showClientLogos to false.`,
      );
    }
  });
  return site.clientNames;
}
