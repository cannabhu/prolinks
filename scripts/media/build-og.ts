// npm run media:og
// Writes public/media/og/<slug>.jpg (1200×630) for `default` and each project, from the
// published cover's largest WebP. Skips outputs newer than their source.

import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import sharp from "sharp";
import manifest from "../../content/media.generated.json" with { type: "json" };
import { seoContent } from "../../content/seo";
import { LocalMediaSchema, OriginalProjectSlugSchema, type LocalMedia } from "../../types/content";
import { PUBLIC_MEDIA_DIR, isFresh } from "./shared";

const OUT_DIR = path.join(PUBLIC_MEDIA_DIR, "og");
const MAX_BYTES = 250 * 1024;
const media = z.array(LocalMediaSchema).parse(manifest);

function sourceFor(item: LocalMedia): { file: string; width: number } {
  const largest = item.srcset.toSorted((a, b) => b.w - a.w)[0];
  if (!largest) throw new Error(`${item.slug}/${item.name}: empty srcset`);
  return { file: path.join(process.cwd(), "public", largest.src), width: largest.w };
}

async function render(file: string, quality: number): Promise<Buffer> {
  return sharp(file)
    .resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })
    .jpeg({ quality })
    .toBuffer();
}

const targets: { out: string; item: LocalMedia | undefined }[] = [
  {
    out: "default",
    item: media.find((m) => m.slug === seoContent.defaultImage.slug && m.name === seoContent.defaultImage.name),
  },
  ...OriginalProjectSlugSchema.options.map((slug) => ({
    out: slug as string,
    item: media.find((m) => m.slug === slug && m.role === "cover"),
  })),
];

await mkdir(OUT_DIR, { recursive: true });
let failed = false;
for (const { out, item } of targets) {
  if (!item) {
    console.error(`✗ ${out}: no source in the manifest`);
    failed = true;
    continue;
  }
  const { file, width } = sourceFor(item);
  const dest = path.join(OUT_DIR, `${out}.jpg`);
  if (await isFresh(dest, file)) {
    console.log(`- ${out}.jpg skipped (up to date)`);
    continue;
  }
  let buffer = await render(file, 82);
  if (buffer.length > MAX_BYTES) buffer = await render(file, 76);
  await writeFile(dest, buffer);
  const kb = ((await stat(dest)).size / 1024).toFixed(0);
  const note = width < 1200 ? `  (source ${width}px wide: upscaled)` : "";
  const over = buffer.length > MAX_BYTES ? "  ! over 250 KB" : "";
  if (over) failed = true;
  console.log(`✓ ${out}.jpg ${kb} KB${note}${over}`);
}
if (failed) process.exit(1);
