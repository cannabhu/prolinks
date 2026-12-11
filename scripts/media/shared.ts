import { stat } from "node:fs/promises";
import path from "node:path";

export const ROOT = process.cwd();
export const SOURCE_DIR = path.join(ROOT, "media-source");
export const CACHE_DIR = path.join(ROOT, ".media-cache");
export const CONVERTED_DIR = path.join(CACHE_DIR, "converted");
export const THUMBS_DIR = path.join(CACHE_DIR, "thumbs");
export const PUBLIC_MEDIA_DIR = path.join(ROOT, "public", "media");
export const MANIFEST_PATH = path.join(ROOT, "content", "media.generated.json");

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png"]);
const HEIC_EXT = new Set([".heic"]);

export function isHeic(file: string): boolean {
  return HEIC_EXT.has(path.extname(file).toLowerCase());
}

export function isImage(file: string): boolean {
  return IMAGE_EXT.has(path.extname(file).toLowerCase()) || isHeic(file);
}

/** Where `sips` writes the JPEG for a HEIC source. */
export function convertedPath(slug: string, file: string): string {
  return path.join(CONVERTED_DIR, slug, `${path.parse(file).name}.jpg`);
}

/**
 * The file sharp should read for a curated `file`. HEIC sources resolve to
 * their converted JPEG in `.media-cache/converted/`.
 */
export function resolveReadable(slug: string, file: string): string {
  return isHeic(file) ? convertedPath(slug, file) : path.join(SOURCE_DIR, slug, file);
}

export async function mtimeMs(file: string): Promise<number | null> {
  try {
    return (await stat(file)).mtimeMs;
  } catch {
    return null;
  }
}

/** True when `output` exists and is newer than `source`. */
export async function isFresh(output: string, source: string): Promise<boolean> {
  const [out, src] = await Promise.all([mtimeMs(output), mtimeMs(source)]);
  return out !== null && src !== null && out > src;
}

export const VIDEO_INFO_PATH = path.join(CACHE_DIR, "video-info.json");
export const VIDEO_THUMBS_DIR = path.join(CACHE_DIR, "video-thumbs");
export const VIDEO_TMP_DIR = path.join(CACHE_DIR, "video-tmp");
