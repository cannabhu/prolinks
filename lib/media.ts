import { z } from "zod";
import snapshot from "@/content/cms.generated.json";
import {
  GeneratedMediaSchema,
  type GeneratedMedia,
  type MediaRole,
  type ProjectSlug,
} from "@/types/content";

// Parsed at module scope, so a malformed snapshot fails the build.
// The snapshot is written only by `npm run cms:pull`, which runs before every build.
const media: readonly GeneratedMedia[] = z.array(GeneratedMediaSchema).parse(snapshot.media);

/** All media for a project, optionally filtered by role, sorted by `order`. */
export function getMedia(slug: ProjectSlug, role?: MediaRole): GeneratedMedia[] {
  return media
    .filter((item) => item.slug === slug && (role === undefined || item.role === role))
    .toSorted((a, b) => a.order - b.order);
}

/** The project's single cover image. Throws if the snapshot has none. */
export function getCover(slug: ProjectSlug): GeneratedMedia {
  const cover = getMedia(slug, "cover")[0];
  if (!cover) throw new Error(`No cover image for "${slug}" in content/cms.generated.json`);
  return cover;
}

export function getHeroImages(slug: ProjectSlug): GeneratedMedia[] {
  return getMedia(slug, "hero");
}

/** The project's videos. Their `srcset` is empty: never pass them to `MediaImage`. */
export function getVideos(slug: ProjectSlug): GeneratedMedia[] {
  return getMedia(slug, "video");
}

/** One named media entry. Throws if missing: use it only where the image must exist. */
export function getMediaByName(slug: ProjectSlug, name: string): GeneratedMedia {
  const item = findByName(slug, name);
  if (!item) throw new Error(`No media named "${name}" for "${slug}" in content/cms.generated.json`);
  return item;
}

export type MediaPick = { slug: ProjectSlug; name: string };

const warned = new Set<string>();

/**
 * An image picked in code (`content/home.ts`, `content/about.ts`, `content/seo.ts`). Editors can
 * rename or delete images in Sanity, so a missing pick never fails the build: it logs a warning
 * and falls back to that project's cover, or to the first project's cover if the project is gone.
 * `where` names the pick in the warning, for example "Home hero".
 */
export function getMediaPick({ slug, name }: MediaPick, where: string): GeneratedMedia {
  const item = findByName(slug, name);
  // A video has no srcset, so it can't stand in for an image.
  if (item && item.role !== "video") return item;

  const ownCover = getMedia(slug, "cover")[0];
  const fallback = ownCover ?? media.find((entry) => entry.role === "cover");
  if (!fallback) throw new Error("content/cms.generated.json has no cover images");

  const message = ownCover
    ? `${where} pick ${slug}/${name} not found: using the cover`
    : `${where} pick ${slug}/${name} not found (no project "${slug}"): using the ${fallback.slug} cover`;
  if (!warned.has(message)) {
    warned.add(message);
    console.warn(message);
  }
  return fallback;
}

/**
 * An optional image picked in code, for decoration that only works as that exact image (for
 * example a transparent cut-out). Unlike `getMediaPick` there is no cover fallback: a missing
 * pick logs a build warning and returns `undefined`, so the caller renders nothing.
 */
export function findMediaPick({ slug, name }: MediaPick, where: string): GeneratedMedia | undefined {
  const item = findByName(slug, name);
  if (item && item.role !== "video") return item;

  const message = `${where} pick ${slug}/${name} not found: not shown`;
  if (!warned.has(message)) {
    warned.add(message);
    console.warn(message);
  }
  return undefined;
}

function findByName(slug: ProjectSlug, name: string): GeneratedMedia | undefined {
  return media.find((entry) => entry.slug === slug && entry.name === name);
}
