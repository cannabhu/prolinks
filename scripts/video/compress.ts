// npm run video:compress -- <file> [--start <seconds>] [--seconds <seconds>]
// Prepares a clip for upload to the Studio, which takes MP4s of 25 MB or less.
// Writes <name>-web.mp4 and <name>-poster.jpg next to the input; never touches the input.
// Settings match the old local pipeline: long edge ≤ 1280 (no upscaling), H.264 high,
// yuv420p, moov atom first (faststart), no audio, no metadata (strips GPS), 30 fps cap.
// Needs ffmpeg and ffprobe on PATH (brew install ffmpeg).

import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

const MAX_BYTES = 25 * 1024 * 1024;
const CRF_STEPS = [28, 31, 34] as const;
// Caps the long edge at 1280px (portrait: 720 wide → 1280 tall). Never upscales.
const SCALE = "scale='if(gt(iw,ih),min(1280,iw),min(720,iw))':-2";

const USAGE = "Usage: npm run video:compress -- <file> [--start <seconds>] [--seconds <seconds>]";

type Args = { input: string; start?: number; seconds?: number };

function parseArgs(argv: string[]): Args {
  let input: string | undefined;
  let start: number | undefined;
  let seconds: number | undefined;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--start" || arg === "--seconds") {
      const value = Number(argv[++i]);
      if (!Number.isFinite(value) || value < 0 || (arg === "--seconds" && value === 0)) {
        throw new Error(`${arg} needs a positive number of seconds.\n${USAGE}`);
      }
      if (arg === "--start") start = value;
      else seconds = value;
    } else if (arg?.startsWith("--")) {
      throw new Error(`Unknown option ${arg}.\n${USAGE}`);
    } else if (arg) {
      if (input) throw new Error(`One file at a time.\n${USAGE}`);
      input = arg;
    }
  }
  if (!input) throw new Error(USAGE);
  return { input: path.resolve(input), start, seconds };
}

type Probe = { duration: number; fps: number };

function frameRate(rate: string | undefined): number {
  const [n, d] = (rate ?? "0/1").split("/").map(Number);
  return d ? (n ?? 0) / d : 0;
}

async function probe(file: string): Promise<Probe> {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=avg_frame_rate:format=duration",
    "-print_format", "json", file,
  ]);
  const data = JSON.parse(stdout) as { streams: { avg_frame_rate?: string }[]; format: { duration: string } };
  const stream = data.streams[0];
  if (!stream) throw new Error(`No video stream in ${file}`);
  return { duration: Number(data.format.duration), fps: frameRate(stream.avg_frame_rate) };
}

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function encode({ input, start, seconds }: Args, output: string): Promise<{ crf: number; bytes: number }> {
  const { fps } = await probe(input);
  // Autorotate stays on (ffmpeg's default), so `scale` sees a phone clip's displayed size.
  const filter = fps > 30.5 ? `${SCALE},fps=30` : SCALE;
  const tmp = output.replace(/\.mp4$/, ".tmp.mp4");

  try {
    for (const crf of CRF_STEPS) {
      await run("ffmpeg", [
        "-v", "error", "-y",
        ...(start !== undefined ? ["-ss", String(start)] : []),
        ...(seconds !== undefined ? ["-t", String(seconds)] : []),
        "-i", input,
        "-an",
        "-map_metadata", "-1",
        "-vf", filter,
        "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p",
        "-preset", "slow", "-crf", String(crf),
        "-movflags", "+faststart",
        tmp,
      ]);
      const { size } = await stat(tmp);
      console.log(`  crf ${crf}: ${mb(size)}`);
      if (size <= MAX_BYTES) {
        await rename(tmp, output);
        return { crf, bytes: size };
      }
    }
  } finally {
    await rm(tmp, { force: true });
  }
  throw new Error(
    `Still over ${mb(MAX_BYTES)} at crf ${CRF_STEPS.at(-1)}: trim the clip (--start and --seconds) and run again.`,
  );
}

/** One frame at about 30% of the clip, as a JPEG the Studio takes as the poster. */
async function poster(video: string, out: string): Promise<void> {
  const { duration } = await probe(video);
  await run("ffmpeg", [
    "-v", "error", "-y", "-ss", String(Math.round(duration * 0.3 * 100) / 100),
    "-i", video, "-frames:v", "1", "-q:v", "2", out,
  ]);
}

const args = parseArgs(process.argv.slice(2));
if (!existsSync(args.input)) throw new Error(`No such file: ${args.input}`);

const { dir, name } = path.parse(args.input);
const output = path.join(dir, `${name}-web.mp4`);
const posterFile = path.join(dir, `${name}-poster.jpg`);
if (output === args.input || posterFile === args.input) throw new Error("The output would overwrite the input.");

console.log(`Compressing ${path.basename(args.input)} (${mb((await stat(args.input)).size)})`);
const { crf, bytes } = await encode(args, output);
await poster(output, posterFile);
console.log(`Wrote ${path.basename(output)} (${mb(bytes)}, crf ${crf}) and ${path.basename(posterFile)}. Upload both in the Studio.`);
