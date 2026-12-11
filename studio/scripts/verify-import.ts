import { isDeepStrictEqual } from "node:util";
import { getCliClient } from "sanity/cli";
import type { LocalMedia, Project } from "../../types/content";
import { API_VERSION } from "../schemaTypes/constants";
import { HOME_ONLY_NAMES, loadSourceProjects } from "./source-content";

// Spec 23 parity check: Sanity's published projects must match `content/projects.ts`
// and `content/media.generated.json` exactly. Spec 24 runs it again before the old files go.
//   npm run import:verify

type StoredMedia = { name?: string; alt?: string; homeOnly?: boolean; width?: number; height?: number };
type StoredVideo = StoredMedia & { size?: number; mimeType?: string };
type StoredProject = Omit<Project, "year" | "funding"> & {
  _id: string;
  year?: number | null;
  funding?: string | null;
  cover?: StoredMedia;
  heroImages?: StoredMedia[];
  designImages?: StoredMedia[];
  progressImages?: StoredMedia[];
  videos?: StoredVideo[];
};

const image = `{ name, alt, homeOnly, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }`;

// Only published documents: drafts are not part of the site.
const QUERY = `*[_type == "project" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))] | order(number asc) {
  _id, title, "slug": slug.current, number, subtitle, sector, status, location, funding, year, roles,
  overview, scope, brief, process, featured,
  cover ${image},
  heroImages[] ${image},
  designImages[] ${image},
  progressImages[] ${image},
  videos[] { name, alt,
    "width": poster.asset->metadata.dimensions.width, "height": poster.asset->metadata.dimensions.height,
    "size": file.asset->size, "mimeType": file.asset->mimeType }
}`;

const COPY_FIELDS = [
  "title", "number", "subtitle", "sector", "status", "location", "roles",
  "overview", "scope", "brief", "process", "featured",
] as const;

function compareMedia(where: string, expected: LocalMedia[], actual: StoredMedia[] | undefined, hero: boolean): string[] {
  const problems: string[] = [];
  const stored = actual ?? [];
  if (stored.length !== expected.length) {
    problems.push(`${where}: ${stored.length} item(s) in Sanity, ${expected.length} in the manifest`);
  }
  expected.forEach((entry, i) => {
    const item = stored[i];
    const at = `${where}[${i}] ${entry.name}`;
    if (!item) return;
    if (item.name !== entry.name) problems.push(`${at}: name is "${item.name}" (order differs?)`);
    if (item.alt !== entry.alt) problems.push(`${at}: alt differs`);
    // Video posters are written at the video's size, so they stand in for its width and height.
    if (item.width !== entry.width || item.height !== entry.height) {
      problems.push(`${at}: ${item.width}×${item.height} in Sanity, ${entry.width}×${entry.height} in the manifest`);
    }
    if (hero && Boolean(item.homeOnly) !== HOME_ONLY_NAMES.includes(entry.name)) problems.push(`${at}: homeOnly differs`);
  });
  return problems;
}

async function main() {
  const sources = await loadSourceProjects();
  const client = getCliClient({ apiVersion: API_VERSION });
  const stored = await client.fetch<StoredProject[]>(QUERY);
  const problems: string[] = [];

  const expectedSlugs = sources.map((s) => s.project.slug);
  const storedSlugs = stored.map((p) => p.slug);
  for (const slug of storedSlugs.filter((s) => !expectedSlugs.includes(s))) problems.push(`${slug}: in Sanity but not in content/projects.ts`);

  for (const { project, media } of sources) {
    const doc = stored.find((p) => p.slug === project.slug);
    if (!doc) {
      problems.push(`${project.slug}: missing in Sanity`);
      continue;
    }
    const at = project.slug;
    if (doc._id !== `project-${project.slug}`) problems.push(`${at}: _id is ${doc._id}`);
    for (const field of COPY_FIELDS) {
      if (!isDeepStrictEqual(doc[field], project[field])) problems.push(`${at}: ${field} differs`);
    }
    if ((doc.funding ?? undefined) !== project.funding) problems.push(`${at}: funding differs`);
    if ((doc.year ?? null) !== project.year) problems.push(`${at}: year differs`);

    problems.push(
      ...compareMedia(`${at} cover`, media.cover, doc.cover ? [doc.cover] : [], false),
      ...compareMedia(`${at} heroImages`, media.hero, doc.heroImages, true),
      ...compareMedia(`${at} designImages`, media.design, doc.designImages, false),
      ...compareMedia(`${at} progressImages`, media.progress, doc.progressImages, false),
      ...compareMedia(`${at} videos`, media.video, doc.videos, false),
    );
    for (const video of doc.videos ?? []) {
      if (video.mimeType !== "video/mp4") problems.push(`${at} videos ${video.name}: mimeType ${video.mimeType}`);
    }
  }

  if (problems.length > 0) {
    console.error(`Parity check failed (${problems.length}):`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exitCode = 1;
    return;
  }
  const mediaCount = sources.reduce((n, s) => n + Object.values(s.media).flat().length, 0);
  console.log(`Parity check passed: ${stored.length} projects and ${mediaCount} media entries match content/ and the manifest.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
