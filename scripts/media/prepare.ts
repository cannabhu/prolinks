// npm run media:prepare
// 1. Converts every HEIC in media-source/ to JPEG with macOS `sips`
//    (sharp's prebuilt binaries can't decode HEIC).
// 2. Writes a 480px-wide JPEG thumbnail of every image, for curation.
// Never writes into media-source/. All output goes to .media-cache/.

import { execFile } from "node:child_process";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { OriginalProjectSlugSchema } from "../../types/content";
import {
  SOURCE_DIR,
  THUMBS_DIR,
  convertedPath,
  isFresh,
  isHeic,
  isImage,
  resolveReadable,
} from "./shared";

const run = promisify(execFile);

const counts = { converted: 0, thumbs: 0, skipped: 0, failed: 0 };

async function convertHeic(slug: string, file: string): Promise<void> {
  const input = path.join(SOURCE_DIR, slug, file);
  const output = convertedPath(slug, file);
  if (await isFresh(output, input)) {
    counts.skipped++;
    return;
  }
  await mkdir(path.dirname(output), { recursive: true });
  // Argument array, never a shell string: filenames contain spaces and commas.
  await run("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "90", input, "--out", output]);
  counts.converted++;
}

async function thumbnail(slug: string, file: string): Promise<void> {
  const input = resolveReadable(slug, file);
  const output = path.join(THUMBS_DIR, slug, `${file}.jpg`);
  if (await isFresh(output, input)) {
    counts.skipped++;
    return;
  }
  await mkdir(path.dirname(output), { recursive: true });
  await sharp(input)
    .rotate()
    .resize({ width: 480, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toFile(output);
  counts.thumbs++;
}

async function main(): Promise<void> {
  for (const slug of OriginalProjectSlugSchema.options) {
    const files = (await readdir(path.join(SOURCE_DIR, slug))).filter(isImage).sort();
    for (const file of files) {
      try {
        if (isHeic(file)) await convertHeic(slug, file);
        await thumbnail(slug, file);
      } catch (error) {
        counts.failed++;
        console.error(`✗ ${slug}/${file}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  console.log(
    `media:prepare: ${counts.converted} HEIC converted, ${counts.thumbs} thumbnails written, ` +
      `${counts.skipped} skipped, ${counts.failed} failed`,
  );
  if (counts.failed > 0) process.exitCode = 1;
}

await main();
