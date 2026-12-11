import type { ProjectSlug, Sector } from "@/types/content";

export const homeContent = {
  // A cut-out (transparent background) image, so the building sits directly on the page.
  heroImage: { slug: "sidi-ayokas-place", name: "hero-cutout" },
  // A construction photo for the About teaser. The owner can swap it.
  aboutImage: { slug: "sidi-ayokas-place", name: "upper-slab-reinforcement" },
  // A construction photo (2048×1536) beside the stat tiles. Unverified; the owner can swap it.
  statsImage: { slug: "westgate-mall", name: "upper-floors" },
} as const;

// Every pick below is `{ slug, name }` of an image in Sanity. Each resolves through `getMediaPick`
// (lib/media.ts): a missing one logs a build warning and falls back to the project's cover.

// One image per sector card. The owner can swap any line.
export const sectorImages: Record<Sector, { slug: ProjectSlug; name: string }> = {
  residential: { slug: "wings-of-shelter", name: "front-elevation" },
  commercial: { slug: "sidi-ayokas-place", name: "render-front-elevation" },
  institutional: { slug: "unilorin-faculty-of-law", name: "front-approach" },
};

// Mosaic order. Only `completed` projects appear: `getPreviousWorkTiles` skips any other tile,
// and any tile whose image is missing, with a build warning.
// Mostly 3D renders: UNILORIN's completed site photos are too small (about 1000px wide).
// Unviewed choices; the owner can swap any line. Add rows when more statuses are confirmed.
export const previousWorkImages: readonly { slug: ProjectSlug; name: string }[] = [
  { slug: "unilorin-faculty-of-law", name: "render-aerial" },
  { slug: "bells-chemical-laboratory", name: "front-elevation" },
  { slug: "bells-lecture-theatre", name: "front-elevation" },
  { slug: "unilorin-faculty-of-law", name: "render-corner" },
  { slug: "bells-chemical-laboratory", name: "bench-rows" },
  { slug: "bells-lecture-theatre", name: "entrance-view" },
  { slug: "unilorin-faculty-of-law", name: "library-render-front" },
];
