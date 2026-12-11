// npm run media:video-prepare
// Probes every raw *.mp4 and writes 4 thumbnails per clip, so clips can be
// curated by eye. Output goes to .media-cache/ only; never writes into media-source/.

import { execFile } from "node:child_process";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { OriginalProjectSlugSchema } from "../../types/content";
import { SOURCE_DIR, VIDEO_INFO_PATH, VIDEO_THUMBS_DIR, isFresh } from "./shared";

const run = promisify(execFile);
const FRACTIONS = [0.1, 0.35, 0.6, 0.85] as const;

type ProbeStream = {
  codec_type: string;
  width?: number;
  height?: number;
  avg_frame_rate?: string;
  tags?: Record<string, string>;
  side_data_list?: { rotation?: number }[];
};

type Info = {
  slug: string;
  file: string;
  duration: number;
  width: number;
  height: number;
  fps: number;
  sizeMB: number;
  hasAudio: boolean;
};

function parseFps(rate: string | undefined): number {
  const [n, d] = (rate ?? "0/1").split("/").map(Number);
  return d ? Math.round(((n ?? 0) / d) * 100) / 100 : 0;
}

async function probe(slug: string, file: string): Promise<Info> {
  const input = path.join(SOURCE_DIR, slug, file);
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-print_format", "json", "-show_format", "-show_streams", input,
  ]);
  const data = JSON.parse(stdout) as { format: { duration?: string }; streams: ProbeStream[] };
  const video = data.streams.find((s) => s.codec_type === "video");
  if (!video?.width || !video.height) throw new Error("no video stream");
  // Report the displayed size: phone portrait clips store a rotation flag.
  const rotation = Math.abs(video.side_data_list?.find((d) => d.rotation !== undefined)?.rotation ?? 0);
  const swap = rotation === 90 || rotation === 270;
  return {
    slug,
    file,
    duration: Math.round(Number(data.format.duration ?? 0) * 100) / 100,
    width: swap ? video.height : video.width,
    height: swap ? video.width : video.height,
    fps: parseFps(video.avg_frame_rate),
    sizeMB: Math.round(((await stat(input)).size / 1024 / 1024) * 10) / 10,
    hasAudio: data.streams.some((s) => s.codec_type === "audio"),
  };
}

async function main(): Promise<void> {
  const infos: Info[] = [];
  let thumbs = 0;
  let skipped = 0;
  let failed = 0;

  for (const slug of OriginalProjectSlugSchema.options) {
    const files = (await readdir(path.join(SOURCE_DIR, slug)))
      .filter((f) => path.extname(f).toLowerCase() === ".mp4")
      .sort();
    for (const file of files) {
      try {
        const info = await probe(slug, file);
        infos.push(info);
        const input = path.join(SOURCE_DIR, slug, file);
        const outDir = path.join(VIDEO_THUMBS_DIR, slug);
        await mkdir(outDir, { recursive: true });
        for (const [i, fraction] of FRACTIONS.entries()) {
          const output = path.join(outDir, `${path.parse(file).name}-${i + 1}.jpg`);
          if (await isFresh(output, input)) {
            skipped++;
            continue;
          }
          await run("ffmpeg", [
            "-v", "error", "-y",
            "-ss", String(Math.round(info.duration * fraction * 100) / 100),
            "-i", input,
            "-frames:v", "1",
            "-vf", "scale=480:-2",
            output,
          ]);
          thumbs++;
        }
        console.log(`✓ ${slug}/${file} (${info.duration}s, ${info.width}×${info.height}, ${info.sizeMB} MB)`);
      } catch (error) {
        failed++;
        console.error(`✗ ${slug}/${file}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  await mkdir(path.dirname(VIDEO_INFO_PATH), { recursive: true });
  await writeFile(VIDEO_INFO_PATH, JSON.stringify(infos, null, 2) + "\n");
  console.log(`media:video-prepare: ${infos.length} clips, ${thumbs} thumbnails written, ${skipped} skipped, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

await main();
