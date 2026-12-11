// npm run cms:pull (also runs before every `npm run build`)
// Reads every published project from Sanity and writes content/cms.generated.json,
// the snapshot that lib/projects.ts and lib/media.ts read. Reads the live API, not the
// CDN, so a build started by a publish never sees a stale result. One request per run.
// Needs SANITY_PROJECT_ID and SANITY_DATASET (the root .env.local, or the host's build env).
// No token: the dataset is public and only published documents are read.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createImageUrlBuilder } from "@sanity/image-url";
import { z } from "zod";
import {
  CmsSnapshotSchema,
  MediaRoleSchema,
  ProjectSchema,
  type CmsSnapshot,
  type GeneratedMedia,
  type MediaRole,
  type MediaWidth,
  type Project,
} from "../../types/content";
import {
  PROJECTS_QUERY,
  RawProjectSchema,
  type RawImage,
  type RawNamedImage,
  type RawProject,
  type RawVideo,
} from "./schema";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT_FILE = path.join(ROOT, "content/cms.generated.json");
const API_VERSION = "v2026-12-01";

/** The same tiers as the old local pipeline (scripts/media/build-images.ts). */
const WIDTHS = [640, 1280, 2048] as const satisfies readonly MediaWidth[];
const PORTRAIT_MAX_WIDTH = 1280;
const QUALITY = 74;
const POSTER_WIDTH = 1280;
const OG = { width: 1200, height: 630, quality: 82 } as const;

// --- Config ------------------------------------------------------------------

function env(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to .env.local (see .env.example), or to the host's build environment variables.`,
    );
  }
  return value;
}

const projectId = env("SANITY_PROJECT_ID");
const dataset = env("SANITY_DATASET");
const builder = createImageUrlBuilder({ projectId, dataset });

// --- Fetch -------------------------------------------------------------------

async function fetchProjects(): Promise<unknown[]> {
  const url = new URL(`https://${projectId}.api.sanity.io/${API_VERSION}/data/query/${dataset}`);
  url.searchParams.set("query", PROJECTS_QUERY);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("returnQuery", "false");

  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Sanity query failed: ${response.status} ${response.statusText}\n${body.slice(0, 500)}`);
  }
  const json: unknown = await response.json();
  return z.object({ result: z.array(z.unknown()) }).parse(json).result;
}

// --- Validate ----------------------------------------------------------------

/** Every problem across every project, so one run lists them all. */
function validate(raw: unknown[]): RawProject[] {
  const problems: string[] = [];
  const projects: RawProject[] = [];

  if (raw.length === 0) problems.push("no published projects");

  raw.forEach((item, index) => {
    const label = describe(item, index);
    const parsed = RawProjectSchema.safeParse(item);
    if (!parsed.success) {
      problems.push(`${label}:\n${indent(z.prettifyError(parsed.error))}`);
      return;
    }
    projects.push(parsed.data);
  });

  for (const [key, what] of [
    ["slug", "slug"],
    ["number", "number"],
  ] as const) {
    const seen = new Map<string | number, string>();
    for (const project of projects) {
      const other = seen.get(project[key]);
      if (other) problems.push(`duplicate ${what} ${JSON.stringify(project[key])}: ${other} and ${project._id}`);
      seen.set(project[key], project._id);
    }
  }

  for (const project of projects) {
    const names = mediaItems(project).map(({ name }) => name);
    const duplicates = names.filter((name, i) => names.indexOf(name) !== i);
    if (duplicates.length > 0) {
      problems.push(`${project.slug}: duplicate media names: ${[...new Set(duplicates)].join(", ")}`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Sanity content failed validation (${problems.length}):\n- ${problems.join("\n- ")}`);
  }
  return projects;
}

function describe(item: unknown, index: number): string {
  const record = typeof item === "object" && item !== null ? (item as Record<string, unknown>) : {};
  const slug = typeof record.slug === "string" ? record.slug : undefined;
  const id = typeof record._id === "string" ? record._id : undefined;
  return slug ?? id ?? `project #${index + 1}`;
}

const indent = (text: string) => text.replace(/^/gm, "    ");

// --- Normalize ---------------------------------------------------------------

/** The image's size after the editor's crop, computed as @sanity/image-url computes its `rect`. */
function croppedSize({ asset, crop }: RawImage): { width: number; height: number } {
  const { width, height } = asset.metadata.dimensions;
  if (!crop) return { width, height };
  const left = Math.round(crop.left * width);
  const top = Math.round(crop.top * height);
  return {
    width: Math.round(width - crop.right * width - left),
    height: Math.round(height - crop.bottom * height - top),
  };
}

/** Each tier below the width, plus the first tier at or above it. Portraits stop at 1280. */
function targetWidths({ width, height }: { width: number; height: number }): MediaWidth[] {
  const tiers = height > width ? WIDTHS.filter((w) => w <= PORTRAIT_MAX_WIDTH) : WIDTHS;
  const widths: MediaWidth[] = tiers.filter((w) => w < width);
  const next = tiers.find((w) => w >= width) ?? tiers.at(-1);
  if (next !== undefined && !widths.includes(next)) widths.push(next);
  return widths;
}

const source = (image: RawImage) => ({
  asset: { _id: image.asset._id },
  ...(image.crop ? { crop: image.crop } : {}),
  ...(image.hotspot ? { hotspot: image.hotspot } : {}),
});

/** `fit=max` never upscales; `auto=format` serves WebP or AVIF to browsers that take them. */
function imageUrl(image: RawImage, width: number): string {
  return builder.image(source(image)).width(width).fit("max").auto("format").quality(QUALITY).url();
}

/** 1200×630 JPEG. Uses the editor's crop and hotspot when set, otherwise Sanity's entropy crop. */
function ogUrl(image: RawImage): string {
  const url = builder
    .image(source(image))
    .width(OG.width)
    .height(OG.height)
    .fit("crop")
    .format("jpg")
    .quality(OG.quality);
  return (image.crop || image.hotspot ? url : url.crop("entropy")).url();
}

type RoleItem = { role: MediaRole; name: string };

function mediaItems(project: RawProject): RoleItem[] {
  return [
    { role: "cover" as const, name: project.cover.name },
    ...project.heroImages.map(({ name }) => ({ role: "hero" as const, name })),
    ...project.designImages.map(({ name }) => ({ role: "design" as const, name })),
    ...project.progressImages.map(({ name }) => ({ role: "progress" as const, name })),
    ...project.videos.map(({ name }) => ({ role: "video" as const, name })),
  ];
}

function imageEntry(slug: string, role: MediaRole, order: number, image: RawNamedImage): GeneratedMedia {
  const size = croppedSize(image);
  return {
    slug,
    name: image.name,
    role,
    width: size.width,
    height: size.height,
    blurDataURL: image.asset.metadata.lqip,
    alt: image.alt,
    order,
    srcset: targetWidths(size).map((w) => ({ w, src: imageUrl(image, w) })),
    ...(image.homeOnly ? { homeOnly: true } : {}),
    og: ogUrl(image),
  };
}

function videoEntry(slug: string, order: number, video: RawVideo): GeneratedMedia {
  const size = croppedSize(video.poster);
  return {
    slug,
    name: video.name,
    role: "video",
    width: size.width,
    height: size.height,
    blurDataURL: video.poster.asset.metadata.lqip,
    alt: video.alt,
    order,
    srcset: [],
    poster: imageUrl(video.poster, POSTER_WIDTH),
    src: video.file.url,
  };
}

function normalizeProject(raw: RawProject): Project {
  return ProjectSchema.parse({
    slug: raw.slug,
    number: raw.number,
    title: raw.title,
    subtitle: raw.subtitle,
    sector: raw.sector,
    location: raw.location,
    ...(raw.funding?.trim() ? { funding: raw.funding.trim() } : {}),
    status: raw.status,
    year: raw.year ?? null,
    roles: raw.roles,
    overview: raw.overview,
    scope: raw.scope,
    brief: raw.brief,
    process: raw.process,
    featured: raw.featured ?? false,
  });
}

function normalizeMedia(raw: RawProject): GeneratedMedia[] {
  const at = (i: number) => i + 1;
  return [
    imageEntry(raw.slug, "cover", 1, raw.cover),
    ...raw.heroImages.map((image, i) => imageEntry(raw.slug, "hero", at(i), image)),
    ...raw.designImages.map((image, i) => imageEntry(raw.slug, "design", at(i), image)),
    ...raw.progressImages.map((image, i) => imageEntry(raw.slug, "progress", at(i), image)),
    ...raw.videos.map((video, i) => videoEntry(raw.slug, at(i), video)),
  ];
}

function normalize(raw: RawProject[]): CmsSnapshot {
  const problems: string[] = [];
  const projects: Project[] = [];
  const media: GeneratedMedia[] = [];
  for (const project of raw) {
    try {
      projects.push(normalizeProject(project));
      media.push(...normalizeMedia(project));
    } catch (error) {
      const detail = error instanceof z.ZodError ? z.prettifyError(error) : String(error);
      problems.push(`${project.slug}:\n${indent(detail)}`);
    }
  }
  if (problems.length > 0) {
    throw new Error(`Sanity content failed validation (${problems.length}):\n- ${problems.join("\n- ")}`);
  }

  const number = new Map(projects.map((p) => [p.slug, p.number]));
  const roleRank = (role: MediaRole) => MediaRoleSchema.options.indexOf(role);
  return CmsSnapshotSchema.parse({
    projects: projects.toSorted((a, b) => a.number - b.number),
    media: media.toSorted(
      (a, b) =>
        (number.get(a.slug) ?? 0) - (number.get(b.slug) ?? 0) ||
        roleRank(a.role) - roleRank(b.role) ||
        a.order - b.order,
    ),
  });
}

// --- Write -------------------------------------------------------------------

function write(snapshot: CmsSnapshot): boolean {
  const json = `${JSON.stringify(snapshot, null, 2)}\n`;
  if (existsSync(OUT_FILE) && readFileSync(OUT_FILE, "utf8") === json) return false;
  writeFileSync(OUT_FILE, json);
  return true;
}

const raw = await fetchProjects();
const snapshot = normalize(validate(raw));
const changed = write(snapshot);
const videos = snapshot.media.filter((m) => m.role === "video").length;
console.log(
  `cms:pull: ${snapshot.projects.length} projects, ${snapshot.media.length} media entries (${videos} videos) from ${projectId}/${dataset}. ` +
    (changed ? "Wrote content/cms.generated.json." : "No changes."),
);
