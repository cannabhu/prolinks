// npm run media:images (runs media:prepare first)
// Turns the curated raw images into responsive WebP at 640/1280/2048 plus a
// blur placeholder, and writes content/media.generated.json. Files are
// processed one at a time: some sources are 15360px wide.

import { mkdir, readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { z } from "zod";
import { mediaCuration } from "../../content/media-curation";
import {
  CuratedMediaSchema,
  LocalMediaSchema,
  OriginalProjectSlugSchema,
  type LocalMedia,
  type MediaWidth,
  type OriginalProjectSlug,
} from "../../types/content";
import { exists, readManifest, writeManifest } from "./manifest";
import { PUBLIC_MEDIA_DIR, ROOT, isFresh, resolveReadable } from "./shared";

const WIDTHS = [640, 1280, 2048] as const satisfies readonly MediaWidth[];
const PORTRAIT_MAX_WIDTH = 1280;
const ROLE_LIMITS = { cover: [1, 1], hero: [1, 5], design: [0, 12], progress: [0, 12] } as const;

sharp.cache(false);

// --- Validation --------------------------------------------------------------

const CurationSchema = z
  .record(OriginalProjectSlugSchema, z.array(CuratedMediaSchema))
  .superRefine((curation, ctx) => {
    for (const slug of OriginalProjectSlugSchema.options) {
      const entries = curation[slug];
      if (!entries) {
        ctx.addIssue({ code: "custom", path: [slug], message: "missing slug" });
        continue;
      }
      for (const [role, [min, max]] of Object.entries(ROLE_LIMITS)) {
        const count = entries.filter((entry) => entry.role === role).length;
        if (count < min || count > max) {
          const want = min === max ? `exactly ${min}` : `${min}–${max}`;
          ctx.addIssue({ code: "custom", path: [slug], message: `needs ${want} "${role}", has ${count}` });
        }
      }
      const seen = new Set<string>();
      for (const entry of entries) {
        if (seen.has(entry.name)) {
          ctx.addIssue({ code: "custom", path: [slug], message: `duplicate name "${entry.name}"` });
        }
        seen.add(entry.name);
      }
    }
  });

// --- Image build -------------------------------------------------------------

/**
 * Widths to publish for a source of `width` pixels: every target below
 * it, plus the next target up (resized `withoutEnlargement`, so it holds the
 * full source width). This never upscales and never writes duplicate files.
 *
 * Portrait sources (taller than wide) stop at 1280: at 2048 wide a 7 MP phone
 * photo is far more pixels than any slot shows. The cap is on the tier list,
 * not on height, so each `w` descriptor still equals the file's real width.
 */
function targetWidths({ width, height }: { width: number; height: number }): MediaWidth[] {
  const tiers = height > width ? WIDTHS.filter((w) => w <= PORTRAIT_MAX_WIDTH) : WIDTHS;
  const widths: MediaWidth[] = tiers.filter((w) => w < width);
  const next = tiers.find((w) => w >= width) ?? tiers.at(-1);
  if (next !== undefined && !widths.includes(next)) widths.push(next);
  return widths;
}

/** Width and height as displayed, after the EXIF rotation. */
async function orientedSize(file: string): Promise<{ width: number; height: number }> {
  const { width, height, orientation } = await sharp(file).metadata();
  return (orientation ?? 1) >= 5 ? { width: height, height: width } : { width, height };
}

type Result = { media: LocalMedia; written: number };

async function buildEntry(slug: OriginalProjectSlug, entry: z.infer<typeof CuratedMediaSchema>): Promise<Result> {
  const source = resolveReadable(slug, entry.file);
  if (!(await exists(source))) throw new Error(`missing source: ${path.relative(ROOT, source)}`);

  const outDir = path.join(PUBLIC_MEDIA_DIR, slug);
  await mkdir(outDir, { recursive: true });

  const widths = targetWidths(await orientedSize(source));
  const outputs = widths.map((w) => ({ w, file: path.join(outDir, `${entry.name}-${w}.webp`) }));

  let written = 0;
  for (const { w, file } of outputs) {
    if (await isFresh(file, source)) continue;
    // No .withMetadata(): output is stripped of EXIF, including phone GPS data.
    await sharp(source)
      .rotate()
      // Width only: srcset `w` descriptors are widths, so portraits keep their full height.
      .resize({ width: w, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 74, effort: 5 })
      .toFile(file);
    written++;
  }

  // Intrinsic size = the largest published file. The blur is taken from the
  // smallest one, so a fully skipped run never decodes the full-size source.
  const largest = outputs.at(-1)!;
  const smallest = outputs[0]!;
  const { width, height } = await sharp(largest.file).metadata();
  const blur = await sharp(smallest.file).resize({ width: 16 }).webp({ quality: 40 }).toBuffer();

  const media: LocalMedia = {
    slug,
    name: entry.name,
    role: entry.role,
    width,
    height,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    alt: entry.alt,
    order: entry.order,
    srcset: outputs.map(({ w }) => ({ w, src: `/media/${slug}/${entry.name}-${w}.webp` })),
  };
  return { media: LocalMediaSchema.parse(media), written };
}

// --- Manifest ----------------------------------------------------------------

/** WebP files in public/media/ that no manifest entry references. Reported, never deleted. */
async function findOrphans(manifest: LocalMedia[]): Promise<string[]> {
  const referenced = new Set(
    manifest.flatMap((media) => [
      ...media.srcset.map((item) => item.src),
      ...(media.poster ? [media.poster] : []),
    ]),
  );
  const orphans: string[] = [];
  for (const slug of await readdir(PUBLIC_MEDIA_DIR)) {
    const dir = path.join(PUBLIC_MEDIA_DIR, slug);
    if (!(await stat(dir)).isDirectory()) continue;
    for (const file of await readdir(dir)) {
      const src = `/media/${slug}/${file}`;
      if (file.endsWith(".webp") && !referenced.has(src)) orphans.push(src);
    }
  }
  return orphans;
}

async function totalBytes(manifest: LocalMedia[]): Promise<number> {
  let total = 0;
  for (const media of manifest) {
    for (const { src } of media.srcset) total += (await stat(path.join(ROOT, "public", src))).size;
  }
  return total;
}

// --- Main --------------------------------------------------------------------

async function main(): Promise<void> {
  const parsed = CurationSchema.safeParse(mediaCuration);
  if (!parsed.success) {
    console.error("✗ content/media-curation.ts is invalid:\n" + z.prettifyError(parsed.error));
    process.exit(1);
  }

  // Check every source up front, so a typo fails before any slow work starts.
  const curation = parsed.data;
  const missing: string[] = [];
  for (const slug of OriginalProjectSlugSchema.options) {
    for (const entry of curation[slug] ?? []) {
      if (entry.role === "video") continue;
      if (!(await exists(resolveReadable(slug, entry.file)))) missing.push(`${slug}/${entry.file}`);
    }
  }
  if (missing.length > 0) {
    console.error(`✗ missing source files (run npm run media:prepare for HEIC):\n  ${missing.join("\n  ")}`);
    process.exit(1);
  }

  const counts = { processed: 0, skipped: 0, failed: 0 };
  const images: LocalMedia[] = [];

  for (const slug of OriginalProjectSlugSchema.options) {
    for (const entry of curation[slug] ?? []) {
      if (entry.role === "video") continue; // spec 04
      try {
        const { media, written } = await buildEntry(slug, entry);
        images.push(media);
        if (written > 0) {
          counts.processed++;
          console.log(`✓ ${slug}/${entry.name} (${written} file${written === 1 ? "" : "s"})`);
        } else {
          counts.skipped++;
        }
      } catch (error) {
        counts.failed++;
        console.error(`✗ ${slug}/${entry.file}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  if (counts.failed > 0) {
    console.error(`media:images: ${counts.failed} failed. content/media.generated.json was not written.`);
    process.exit(1);
  }

  const videos = (await readManifest()).filter((media) => media.role === "video");
  const manifest = await writeManifest([...images, ...videos]);

  const orphans = await findOrphans(manifest);
  if (orphans.length > 0) {
    console.warn(`! ${orphans.length} unreferenced file(s) in public/media/ (not deleted):\n  ${orphans.join("\n  ")}`);
  }

  const mb = (await totalBytes(manifest)) / 1024 / 1024;
  console.log(
    `media:images: ${counts.processed} processed, ${counts.skipped} skipped, ${counts.failed} failed, ` +
      `${mb.toFixed(1)} MB of image output (${images.length} images)`,
  );
}

await main();
