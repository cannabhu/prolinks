import { getPublishedId, type SanityDocument, type ValidationContext } from "sanity";

import { fetchOriginal, findGps } from "../../scripts/cms/gps";
import { API_VERSION, KEBAB_CASE, MAX_VIDEO_BYTES, MIN_IMAGE_WIDTH } from "./constants";

export { API_VERSION, KEBAB_CASE } from "./constants";

/** Title → kebab-case slug: "Hallmark University — Take-off Campus" → "hallmark-university-take-off-campus". */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

type Named = { name?: unknown };

/** Every media `name` in a project document: cover, hero, design, progress and video items. */
export function mediaNames(document: SanityDocument | undefined): string[] {
  if (!document) return [];
  const single = (value: unknown) => (value as Named | undefined)?.name;
  const list = (value: unknown) => (Array.isArray(value) ? (value as Named[]).map((item) => item?.name) : []);
  return [
    single(document.cover),
    ...list(document.heroImages),
    ...list(document.designImages),
    ...list(document.progressImages),
    ...list(document.videos),
  ].filter((name): name is string => typeof name === "string" && name.length > 0);
}

/** `name` must be kebab-case and unique across all media in the project. */
export function validateMediaName(value: string | undefined, context: ValidationContext): true | string {
  if (!value) return "Give this item a short name, for example front-elevation";
  if (!KEBAB_CASE.test(value)) return "Use lowercase letters, numbers and single hyphens, for example front-elevation";
  const count = mediaNames(context.document).filter((name) => name === value).length;
  return count > 1 ? `"${value}" is used by another image or video in this project. Names must be unique.` : true;
}

/** Image asset ids encode the size: `image-<hash>-<width>x<height>-<ext>`. */
export function imageSizeFromRef(ref: string | undefined): { width: number; height: number } | undefined {
  const match = ref?.match(/-(\d+)x(\d+)-[a-z0-9]+$/);
  if (!match?.[1] || !match[2]) return undefined;
  return { width: Number(match[1]), height: Number(match[2]) };
}

/** The asset id of an image or file field value, if one is uploaded. */
function assetRef(value: unknown): string | undefined {
  const ref = (value as { asset?: { _ref?: unknown } } | undefined)?.asset?._ref;
  return typeof ref === "string" ? ref : undefined;
}

export function requireAsset(value: unknown, what: string): true | string {
  return assetRef(value) ? true : `Upload ${what}`;
}

export function warnIfSmall(value: unknown): true | string {
  const size = imageSizeFromRef(assetRef(value));
  if (!size || size.width >= MIN_IMAGE_WIDTH) return true;
  return `This image is ${size.width}px wide. It will look soft on large screens; use one at least ${MIN_IMAGE_WIDTH}px wide if you have it.`;
}

/** The uploaded video must be MP4 and at most MAX_VIDEO_BYTES. Reads the asset document. */
export async function validateVideoFile(value: unknown, context: ValidationContext): Promise<true | string> {
  const ref = assetRef(value);
  if (!ref) return "Upload an MP4 video";
  const client = context.getClient({ apiVersion: API_VERSION });
  const asset = await client.fetch<{ size?: number; mimeType?: string } | null>(
    `*[_id == $id][0]{ size, mimeType }`,
    { id: ref },
  );
  if (!asset) return true; // Still uploading; validation re-runs when the asset exists.
  if (asset.mimeType !== "video/mp4") return `This file is ${asset.mimeType ?? "not a video"}. Upload an MP4.`;
  if ((asset.size ?? 0) > MAX_VIDEO_BYTES) {
    const mb = ((asset.size ?? 0) / 1024 / 1024).toFixed(1);
    return `This video is ${mb} MB. The limit is 25 MB: compress it first (see the editor guide).`;
  }
  return true;
}

/** GPS result per asset id for this Studio session. An asset's content never changes for its id. */
const gpsChecks = new Map<string, Promise<boolean | undefined>>();

/**
 * Blocks publishing a photo whose original carries GPS location. Sanity serves the original to
 * anyone with its URL, so the location would be public. Downloads the photo once per session
 * (only the head for JPEG). If it can't be checked (still uploading, offline), it passes:
 * `npm run cms:audit` checks again before a deploy.
 */
export async function rejectGps(value: unknown, context: ValidationContext): Promise<true | string> {
  const ref = assetRef(value);
  if (!ref) return true;
  let check = gpsChecks.get(ref);
  if (!check) {
    check = (async () => {
      const client = context.getClient({ apiVersion: API_VERSION });
      const asset = await client.fetch<{ url?: string; mimeType?: string } | null>(`*[_id == $id][0]{ url, mimeType }`, {
        id: ref,
      });
      if (!asset?.url || !asset.mimeType) return undefined;
      const bytes = await fetchOriginal(asset.url, asset.mimeType);
      return (await findGps(bytes, asset.mimeType)).gps;
    })().catch(() => undefined);
    gpsChecks.set(ref, check);
  }
  const hasGps = await check;
  if (hasGps === undefined) gpsChecks.delete(ref); // try again on the next validation run
  return hasGps ? "This photo has GPS location in it. Remove the location (see the editor guide) and upload it again." : true;
}

/** Once published, the slug (part of the page address) cannot change. */
export async function validateSlugUnchanged(
  value: { current?: string } | undefined,
  context: ValidationContext,
): Promise<true | string> {
  const id = context.document?._id;
  if (!id) return true;
  const client = context.getClient({ apiVersion: API_VERSION });
  const published = await client.fetch<string | null>(`*[_id == $id][0].slug.current`, { id: getPublishedId(id) });
  if (published && published !== value?.current) {
    return `This project was published at /work/${published}. The address cannot change: set the slug back to "${published}".`;
  }
  return true;
}

/** `number` (display order) must be unique across projects. */
export async function validateUniqueNumber(value: number | undefined, context: ValidationContext): Promise<true | string> {
  const id = context.document?._id;
  if (value === undefined || !id) return true;
  const client = context.getClient({ apiVersion: API_VERSION });
  const taken = await client.fetch<string | null>(
    `*[_type == "project" && number == $number && !sanity::versionOf($published)][0].title`,
    { number: value, published: getPublishedId(id) },
  );
  return taken ? `${value} is already used by "${taken}". Each project needs its own number.` : true;
}
