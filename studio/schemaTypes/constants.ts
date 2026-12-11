// Limits shared by the Studio schema and the Node scripts in `studio/scripts/`.
// No imports, so scripts can use them without loading the Studio.

export const API_VERSION = "2026-12-01";

export const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Videos are served as uploaded (Sanity does not transcode), so keep them small. */
export const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

/** Below this width the site's 1280 tier is upscaled by the browser. A warning, not an error. */
export const MIN_IMAGE_WIDTH = 1280;

/** Alt text length, in characters. */
export const ALT_LENGTH = { min: 10, max: 200 } as const;

/** Items per media field. Matches `ROLE_LIMITS` in `scripts/media/build-images.ts` and spec 04 (videos). */
export const MEDIA_LIMITS = {
  cover: { min: 1, max: 1 },
  hero: { min: 1, max: 5 },
  design: { min: 0, max: 12 },
  progress: { min: 0, max: 12 },
  video: { min: 0, max: 2 },
} as const;
