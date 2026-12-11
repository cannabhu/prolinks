// npm run cms:audit [-- --fresh]
// Checks the published content in Sanity for what editors' uploads can get wrong. Run it
// before a deploy, after editors add content, or monthly. `npm run cms:audit` pulls the
// snapshot first. Not part of the build: a slow download never blocks a deploy.
//
// Errors (exit 1): GPS location in any uploaded photo or video (the CDN serves originals,
// so it is public), and videos over 25 MB or not MP4.
// Warnings: images under 1280 px wide, weak alt text, image picks in code that no longer
// resolve, previous-work tiles the home page skips, unused files that carry GPS, and
// Free-plan use above 80%.
// Info: unused files and Free-plan use.
//
// Each asset is downloaded once: its GPS result is cached by asset id (the content of an
// id never changes) in .cms-audit-cache.json. `--fresh` ignores the cache.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { aboutPageContent } from "../../content/about";
import { homeContent, previousWorkImages, sectorImages } from "../../content/home";
import { seoContent } from "../../content/seo";
import { CmsSnapshotSchema, type GeneratedMedia, type MediaRole } from "../../types/content";
import { dataset, projectId, query } from "./client";
import { fetchOriginal, findGps, type GpsResult } from "./gps";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SNAPSHOT = path.join(ROOT, "content/cms.generated.json");
const CACHE_FILE = path.join(ROOT, ".cms-audit-cache.json");

const MIN_IMAGE_WIDTH = 1280;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
const MIN_ALT_LENGTH = 10;
const FREE_PLAN = { bytes: 100 * 1024 ** 3, documents: 10_000 } as const;
const DOWNLOADS_AT_ONCE = 6;

/** Field titles as the Studio shows them (studio/schemaTypes/project.ts). */
const FIELD: Record<MediaRole, string> = {
  cover: "Cover image",
  hero: "Hero images",
  design: "Design images",
  progress: "Construction progress images",
  video: "Videos",
};

const GPS_FIX =
  "Replace it in the Studio with a copy without location (see docs/editor-guide.md), publish, then run `npm run assets:prune -- --delete` in studio/.";

// --- Arguments ---------------------------------------------------------------

const args = process.argv.slice(2);
const unknown = args.filter((arg) => arg !== "--fresh");
if (unknown.length > 0) throw new Error(`Unknown option ${unknown.join(" ")}. Usage: npm run cms:audit [-- --fresh]`);
const FRESH = args.includes("--fresh");

// --- Data --------------------------------------------------------------------

const AssetSchema = z.object({
  _id: z.string(),
  url: z.url(),
  mimeType: z.string(),
  size: z.number(),
  used: z.boolean(),
});
type Asset = z.infer<typeof AssetSchema>;

const ASSETS_QUERY = `{
  "assets": *[_type in ["sanity.imageAsset", "sanity.fileAsset"]] {
    _id, url, mimeType, size,
    "used": count(*[_type == "project" && references(^._id)]) > 0
  },
  "documents": count(*)
}`;

const snapshot = CmsSnapshotSchema.parse(JSON.parse(readFileSync(SNAPSHOT, "utf8")));
const { assets, documents } = z
  .object({ assets: z.array(AssetSchema), documents: z.number() })
  .parse(await query(ASSETS_QUERY));
const assetByUrl = new Map(assets.map((asset) => [asset.url, asset]));

// --- Findings ----------------------------------------------------------------

type Level = "error" | "warning" | "info";
type Finding = { level: Level; group: string; text: string; fix?: string };
const findings: Finding[] = [];
const add = (level: Level, group: string, text: string, fix?: string) => findings.push({ level, group, text, fix });

const baseUrl = (url: string) => url.split("?")[0] ?? url;

/** "Design images › site-photo" */
const label = (item: GeneratedMedia, part?: string) =>
  `${FIELD[item.role]} › ${item.name}${part ? ` (${part})` : ""}`;

/** Image asset ids and URLs encode the original size: `…-<width>x<height>.<ext>`. */
function originalWidth(url: string): number | undefined {
  const match = baseUrl(url).match(/-(\d+)x\d+\.[a-z0-9]+$/);
  return match?.[1] ? Number(match[1]) : undefined;
}

// --- GPS (cached) ------------------------------------------------------------

const CacheSchema = z.record(z.string(), z.object({ gps: z.boolean(), where: z.string().optional() }));
const cache: Record<string, { gps: boolean; where?: string }> =
  !FRESH && existsSync(CACHE_FILE) ? CacheSchema.parse(JSON.parse(readFileSync(CACHE_FILE, "utf8"))) : {};
const stats = { downloaded: 0, bytes: 0, cached: 0, failed: 0 };
const gpsByAsset = new Map<string, GpsResult | "failed">();

async function checkGps(asset: Asset): Promise<void> {
  const hit = cache[asset._id];
  if (hit) {
    stats.cached++;
    gpsByAsset.set(asset._id, hit.gps ? { gps: true, where: hit.where ?? "EXIF" } : { gps: false });
    return;
  }
  try {
    const bytes = await fetchOriginal(asset.url, asset.mimeType);
    stats.downloaded++;
    stats.bytes += bytes.length;
    const result = await findGps(bytes, asset.mimeType);
    gpsByAsset.set(asset._id, result);
    cache[asset._id] = result.gps ? { gps: true, where: result.where } : { gps: false };
  } catch (error) {
    stats.failed++;
    gpsByAsset.set(asset._id, "failed");
    add("warning", "Assets", `Could not download ${asset.url} to check it for GPS: ${String(error)}`, "Run the audit again.");
  }
}

/** Every asset, a few at a time. */
async function checkAllGps(): Promise<void> {
  const queue = [...assets];
  const worker = async () => {
    for (let asset = queue.shift(); asset; asset = queue.shift()) await checkGps(asset);
  };
  await Promise.all(Array.from({ length: DOWNLOADS_AT_ONCE }, worker));
}

function reportGps(group: string, what: string, url: string): void {
  const asset = assetByUrl.get(baseUrl(url));
  const result = asset ? gpsByAsset.get(asset._id) : undefined;
  if (result && result !== "failed" && result.gps) {
    add("error", group, `${what} has GPS location in it (${result.where}). Anyone can download the original.`, GPS_FIX);
  }
}

// --- Checks ------------------------------------------------------------------

function checkProjectMedia(): void {
  for (const item of snapshot.media) {
    const group = item.slug;
    if (item.role === "video") {
      const file = item.src ? assetByUrl.get(item.src) : undefined;
      if (!file) add("error", group, `${label(item)}: the video file was not found in Sanity.`, "Upload it again in the Studio.");
      else {
        if (file.mimeType !== "video/mp4") {
          add("error", group, `${label(item)} is ${file.mimeType}, not MP4.`, "Compress it to MP4 (see the editor guide) and upload it again.");
        }
        if (file.size > MAX_VIDEO_BYTES) {
          add("error", group, `${label(item)} is ${mb(file.size)}; the limit is 25 MB.`, "Compress it (see the editor guide) and upload it again.");
        }
        reportGps(group, label(item), file.url);
      }
      if (item.poster) reportGps(group, label(item, "poster"), item.poster);
    } else {
      const src = item.srcset[0]?.src;
      if (src) {
        reportGps(group, label(item), src);
        const width = originalWidth(src);
        if (width !== undefined && width < MIN_IMAGE_WIDTH) {
          add(
            "warning",
            group,
            `${label(item)} is ${width} px wide (under ${MIN_IMAGE_WIDTH}). It looks soft on large screens.`,
            "Replace it with a larger photo if you have one.",
          );
        }
      }
    }
    const alt = item.alt.trim();
    if (alt.length < MIN_ALT_LENGTH) {
      add("warning", group, `${label(item)}: alt text "${alt}" is under ${MIN_ALT_LENGTH} characters.`, "Describe what is visible (see the editor guide).");
    } else if (alt.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === item.name) {
      add("warning", group, `${label(item)}: the alt text repeats the image name.`, "Describe what is visible (see the editor guide).");
    }
  }
}

/** Same rule and wording as `getMediaPick` in lib/media.ts. */
function checkPicks(): void {
  const group = "Images picked in code";
  const picks: [string, { slug: string; name: string }][] = [
    ["Home hero", homeContent.heroImage],
    ["Home about", homeContent.aboutImage],
    ["Home stats", homeContent.statsImage],
    ...Object.entries(sectorImages).map(([sector, pick]): [string, { slug: string; name: string }] => [`Sector ${sector}`, pick]),
    ["About banner", aboutPageContent.bannerImage],
    ["Default share image", seoContent.defaultImage],
  ];
  const firstCover = snapshot.media.find((item) => item.role === "cover");
  for (const [where, { slug, name }] of picks) {
    const found = snapshot.media.some((item) => item.slug === slug && item.name === name && item.role !== "video");
    if (found) continue;
    const ownCover = snapshot.media.some((item) => item.slug === slug && item.role === "cover");
    const text = ownCover
      ? `${where} pick ${slug}/${name} not found: using the cover`
      : `${where} pick ${slug}/${name} not found (no project "${slug}"): using the ${firstCover?.slug ?? "first"} cover`;
    add("warning", group, text, "Rename the image back in the Studio, or change the pick in content/home.ts, content/about.ts or content/seo.ts.");
  }

  // Same rule and wording as `getPreviousWorkTiles` in lib/home.ts.
  for (const { slug, name } of previousWorkImages) {
    const project = snapshot.projects.find((p) => p.slug === slug);
    const reason = !project
      ? `no project "${slug}"`
      : project.status !== "completed"
        ? `status is "${project.status}", not "completed"`
        : snapshot.media.some((item) => item.slug === slug && item.name === name && item.role !== "video")
          ? undefined
          : "image not found";
    if (reason) {
      add("warning", group, `Previous work tile ${slug}/${name} skipped: ${reason}`, "Fix it in the Studio, or change previousWorkImages in content/home.ts.");
    }
  }
}

function checkUnusedAndPlan(): void {
  const unused = assets.filter((asset) => !asset.used);
  if (unused.length > 0) {
    add(
      "info",
      "Assets",
      `${unused.length} uploaded file${unused.length === 1 ? "" : "s"} (${mb(sum(unused))}) used by no published project. Some may be in drafts, which this check can't see.`,
      "Run `npm run assets:prune` in studio/ to list the ones nothing uses, then `-- --delete`.",
    );
    for (const asset of unused) {
      const result = gpsByAsset.get(asset._id);
      if (result && result !== "failed" && result.gps) {
        add("warning", "Assets", `Unused file ${asset.url} has GPS location in it (${result.where}) and is still public.`, "Run `npm run assets:prune -- --delete` in studio/.");
      }
    }
  }

  const bytes = sum(assets);
  const plan = `${gb(bytes)} of 100 GB of files, ${documents.toLocaleString("en")} of 10,000 documents (published only)`;
  const high = bytes > FREE_PLAN.bytes * 0.8 || documents > FREE_PLAN.documents * 0.8;
  add(high ? "warning" : "info", "Free plan", high ? `Above 80%: ${plan}` : plan, high ? "Check usage in sanity.io/manage." : undefined);
}

// --- Report ------------------------------------------------------------------

const sum = (list: { size: number }[]) => list.reduce((total, asset) => total + asset.size, 0);
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const gb = (bytes: number) => `${(bytes / 1024 ** 3).toFixed(2)} GB`;

function report(): number {
  const count = (level: Level) => findings.filter((f) => f.level === level).length;
  const images = snapshot.media.filter((m) => m.role !== "video").length;
  const videos = snapshot.media.length - images;
  console.log(
    `cms:audit: ${projectId}/${dataset}: ${snapshot.projects.length} projects, ${images} images, ${videos} videos. ` +
      `${assets.length} files checked for GPS (${stats.downloaded} downloaded, ${mb(stats.bytes)}; ${stats.cached} from the cache` +
      `${stats.failed ? `; ${stats.failed} failed` : ""}).`,
  );
  console.log(`${count("error")} errors, ${count("warning")} warnings.\n`);

  const order = [...snapshot.projects.map((p) => p.slug), "Images picked in code", "Assets", "Free plan"];
  const groups = [...new Set(findings.map((f) => f.group))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  const rank: Record<Level, number> = { error: 0, warning: 1, info: 2 };
  for (const group of groups) {
    const title = snapshot.projects.find((p) => p.slug === group)?.title;
    console.log(title ? `${title} (${group})` : group);
    for (const f of findings.filter((x) => x.group === group).toSorted((a, b) => rank[a.level] - rank[b.level])) {
      console.log(`  ${f.level.padEnd(7)}  ${f.text}${f.fix ? `\n           Fix: ${f.fix}` : ""}`);
    }
    console.log("");
  }
  return count("error");
}

await checkAllGps();
writeFileSync(CACHE_FILE, `${JSON.stringify(cache, null, 2)}\n`);
checkProjectMedia();
checkPicks();
checkUnusedAndPlan();
const errors = report();
if (errors > 0) {
  console.error(`cms:audit failed: ${errors} error${errors === 1 ? "" : "s"}.`);
  process.exitCode = 1;
}
