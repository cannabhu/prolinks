// npm run media:video [-- --force]
// Encodes the curated `video` rows to small web MP4s (no audio, no metadata)
// with a WebP poster, and merges them into content/media.generated.json.
// Image entries are left untouched. One file at a time: raw clips reach 108 MB.

import { execFile } from "node:child_process";
import { mkdir, readdir, rename, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { mediaCuration } from "../../content/media-curation";
import {
  LocalMediaSchema,
  OriginalProjectSlugSchema,
  type CuratedMedia,
  type LocalMedia,
  type OriginalProjectSlug,
} from "../../types/content";
import { exists, readManifest, writeManifest } from "./manifest";
import { PUBLIC_MEDIA_DIR, ROOT, SOURCE_DIR, VIDEO_TMP_DIR, isFresh } from "./shared";

const run = promisify(execFile);
sharp.cache(false);

const FORCE = process.argv.includes("--force");
const BUDGET_BYTES = 8 * 1024 * 1024;
const CRF_STEPS = [28, 31, 34] as const;
// Caps the long edge at 1280px (portrait: 720 wide → 1280 tall). Never upscales.
const SCALE = "scale='if(gt(iw,ih),min(1280,iw),min(720,iw))':-2";

type VideoRow = CuratedMedia & { slug: OriginalProjectSlug };
type Probe = { width: number; height: number; duration: number; fps: number };

function frameRate(rate: string | undefined): number {
  const [n, d] = (rate ?? "0/1").split("/").map(Number);
  return d ? (n ?? 0) / d : 0;
}

async function probe(file: string): Promise<Probe> {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height,avg_frame_rate:format=duration",
    "-print_format", "json", file,
  ]);
  const data = JSON.parse(stdout) as {
    streams: { width: number; height: number; avg_frame_rate?: string }[];
    format: { duration: string };
  };
  const stream = data.streams[0];
  if (!stream) throw new Error(`no video stream in ${path.relative(ROOT, file)}`);
  return {
    width: stream.width,
    height: stream.height,
    duration: Number(data.format.duration),
    fps: frameRate(stream.avg_frame_rate),
  };
}

async function encode(row: VideoRow, source: string, output: string): Promise<void> {
  const sourceInfo = await probe(source);
  // Phone portrait clips: ffmpeg's default autorotate is left on, so width and
  // height after rotation are what `scale` sees.
  const filter = sourceInfo.fps > 30.5 ? `${SCALE},fps=30` : SCALE;
  const tmp = output.replace(/\.mp4$/, ".tmp.mp4");

  for (const crf of CRF_STEPS) {
    await run("ffmpeg", [
      "-v", "error", "-y",
      ...(row.clip ? ["-ss", String(row.clip.start), "-t", String(row.clip.seconds)] : []),
      "-i", source,
      "-an",
      "-map_metadata", "-1",
      "-vf", filter,
      "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p",
      "-preset", "slow", "-crf", String(crf),
      "-movflags", "+faststart",
      tmp,
    ]);
    if ((await stat(tmp)).size <= BUDGET_BYTES) {
      await rename(tmp, output);
      return;
    }
  }
  throw new Error(
    `still over 8 MB at crf ${CRF_STEPS.at(-1)}: add or shorten \`clip\` for ${row.slug}/${row.name}`,
  );
}

async function makePoster(row: VideoRow, output: string, poster: string, seconds: number): Promise<Buffer> {
  await mkdir(VIDEO_TMP_DIR, { recursive: true });
  const frame = path.join(VIDEO_TMP_DIR, `${row.slug}-${row.name}.jpg`);
  await run("ffmpeg", [
    "-v", "error", "-y", "-ss", String(Math.round(seconds * 0.3 * 100) / 100),
    "-i", output, "-frames:v", "1", "-q:v", "2", frame,
  ]);
  await sharp(frame)
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 74, effort: 5 })
    .toFile(poster);
  return sharp(poster).resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
}

async function main(): Promise<void> {
  const rows: VideoRow[] = OriginalProjectSlugSchema.options.flatMap((slug) =>
    (mediaCuration[slug] ?? []).filter((e) => e.role === "video").map((e) => ({ ...e, slug })),
  );

  // Fail early: duplicate names within a slug, missing sources, too many rows.
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const key = `${row.slug}/${row.name}`;
    if (seen.has(key)) problems.push(`duplicate name "${key}"`);
    seen.add(key);
    const source = path.join(SOURCE_DIR, row.slug, row.file);
    if (!(await exists(source))) problems.push(`missing source: media-source/${row.slug}/${row.file}`);
  }
  for (const slug of OriginalProjectSlugSchema.options) {
    if (rows.filter((r) => r.slug === slug).length > 2) problems.push(`${slug}: more than 2 video rows`);
  }
  if (rows.length < 3 || rows.length > 5) problems.push(`needs 3–5 video rows in total, has ${rows.length}`);
  if (problems.length > 0) {
    console.error("✗ video curation problems:\n  " + problems.join("\n  "));
    process.exit(1);
  }

  const counts = { encoded: 0, skipped: 0, failed: 0 };
  const entries: LocalMedia[] = [];
  const report: string[] = [];
  let totalBytes = 0;

  for (const [index, row] of rows.entries()) {
    const label = `${row.slug}/${row.name}`;
    const source = path.join(SOURCE_DIR, row.slug, row.file);
    const outDir = path.join(PUBLIC_MEDIA_DIR, row.slug);
    const output = path.join(outDir, `${row.name}.mp4`);
    const poster = path.join(outDir, `${row.name}-poster.webp`);
    try {
      await mkdir(outDir, { recursive: true });
      const fresh = !FORCE && (await isFresh(output, source)) && (await exists(poster));
      if (!fresh) {
        console.log(`[${index + 1}/${rows.length}] encoding ${label} …`);
        await encode(row, source, output);
      }
      // Width, height and duration come from the output, never the source.
      const info = await probe(output);
      const blur = await makePoster(row, output, poster, info.duration);
      const size = (await stat(output)).size;
      totalBytes += size;
      if (fresh) counts.skipped++;
      else counts.encoded++;
      report.push(`${fresh ? "·" : "✓"} ${label}: ${(size / 1024 / 1024).toFixed(2)} MB, ${info.duration.toFixed(1)} s, ${info.width}×${info.height}`);
      entries.push(
        LocalMediaSchema.parse({
          slug: row.slug,
          name: row.name,
          role: "video",
          width: info.width,
          height: info.height,
          blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
          alt: row.alt,
          order: row.order,
          srcset: [],
          src: `/media/${row.slug}/${row.name}.mp4`,
          poster: `/media/${row.slug}/${row.name}-poster.webp`,
        }),
      );
    } catch (error) {
      counts.failed++;
      console.error(`✗ ${label}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  report.forEach((line) => console.log(line));
  if (counts.failed > 0) {
    console.error(`media:video: ${counts.failed} failed. content/media.generated.json was not written.`);
    process.exit(1);
  }

  const images = (await readManifest()).filter((media) => media.role !== "video");
  const manifest = await writeManifest([...images, ...entries]);

  // Unreferenced .mp4 / poster files: reported, never deleted.
  const referenced = new Set(manifest.flatMap((m) => [m.src, m.poster].filter(Boolean)));
  const orphans: string[] = [];
  for (const slug of await readdir(PUBLIC_MEDIA_DIR)) {
    const dir = path.join(PUBLIC_MEDIA_DIR, slug);
    if (!(await stat(dir)).isDirectory()) continue;
    for (const file of await readdir(dir)) {
      if (file.endsWith(".mp4") && !referenced.has(`/media/${slug}/${file}`)) orphans.push(`/media/${slug}/${file}`);
    }
  }
  if (orphans.length > 0) console.warn(`! ${orphans.length} unreferenced .mp4 file(s) in public/media/ (not deleted):\n  ${orphans.join("\n  ")}`);

  console.log(
    `media:video: ${counts.encoded} encoded, ${counts.skipped} skipped, ${counts.failed} failed, ` +
      `${(totalBytes / 1024 / 1024).toFixed(2)} MB of video`,
  );
}

await main();
