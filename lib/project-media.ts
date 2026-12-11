import { getCover, getMedia } from "@/lib/media";
import type { GeneratedMedia, ProjectSlug } from "@/types/content";

const MAX_HERO_SLIDES = 6;

/** The cover first, then the `hero` images in order, without home-only images. At most 6, never empty. */
export function getHeroSlides(slug: ProjectSlug): GeneratedMedia[] {
  const cover = getCover(slug);
  const heroes = getMedia(slug, "hero").filter(
    (item) => !item.homeOnly && item.name !== cover.name,
  );
  return [cover, ...heroes].slice(0, MAX_HERO_SLIDES);
}

/** The first `design` image, otherwise the first `progress` image. Spec 15's gallery skips it. */
export function getCaseStudyImage(slug: ProjectSlug): GeneratedMedia | undefined {
  return getMedia(slug, "design")[0] ?? getMedia(slug, "progress")[0];
}

function withoutCaseStudyImage(slug: ProjectSlug, images: GeneratedMedia[]): GeneratedMedia[] {
  const used = getCaseStudyImage(slug);
  return images.filter((item) => !(used && item.slug === used.slug && item.name === used.name));
}

/** The `design` images, in order, without the case-study image. */
export function getGalleryImages(slug: ProjectSlug): GeneratedMedia[] {
  return withoutCaseStudyImage(slug, getMedia(slug, "design"));
}

/** The `progress` images, in order, without the case-study image (it is one when a project has no `design` images). */
export function getProgressImages(slug: ProjectSlug): GeneratedMedia[] {
  return withoutCaseStudyImage(slug, getMedia(slug, "progress"));
}
