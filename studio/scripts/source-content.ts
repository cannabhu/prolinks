import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { projects as projectContent } from "../../content/projects";
import { LocalMediaSchema, ProjectSchema, type LocalMedia, type MediaRole, type Project } from "../../types/content";
import { ALT_LENGTH, KEBAB_CASE, MAX_VIDEO_BYTES, MEDIA_LIMITS } from "../schemaTypes/constants";

// Reads the site's current content (spec 23): copy from `content/projects.ts` and
// processed media from `content/media.generated.json` + `public/`. Read only.
// Never reads `media-source/`, whose raw files can carry GPS.

/** Hero images made only for the home page. Mirrors `HOME_ONLY_MEDIA` in `lib/project-media.ts`. */
export const HOME_ONLY_NAMES: readonly string[] = ["hero-cutout"];

/** The repo root. Scripts run from `studio/` (`npm run import`), where `sanity exec` needs to be. */
export function repoRoot(): string {
  const cwd = process.cwd();
  if (path.basename(cwd) !== "studio") {
    throw new Error(`Run this from studio/ (npm run import). Current folder: ${cwd}`);
  }
  return path.resolve(cwd, "..");
}

export type SourceMedia = Record<MediaRole, LocalMedia[]>;

export type SourceProject = { project: Project; media: SourceMedia };

/** All 11 projects with their media grouped by role, each role sorted by `order`. */
export async function loadSourceProjects(): Promise<SourceProject[]> {
  const root = repoRoot();
  const projects = ProjectSchema.array().parse(projectContent);
  const manifestJson: unknown = JSON.parse(await readFile(path.join(root, "content/media.generated.json"), "utf8"));
  const manifest = LocalMediaSchema.array().parse(manifestJson);

  const unknownSlugs = [...new Set(manifest.map((m) => m.slug))].filter((slug) => !projects.some((p) => p.slug === slug));
  if (unknownSlugs.length > 0) throw new Error(`Manifest entries for unknown projects: ${unknownSlugs.join(", ")}`);

  return projects
    .toSorted((a, b) => a.number - b.number)
    .map((project) => {
      const byRole = (role: MediaRole) =>
        manifest.filter((m) => m.slug === project.slug && m.role === role).toSorted((a, b) => a.order - b.order);
      return {
        project,
        media: {
          cover: byRole("cover"),
          hero: byRole("hero"),
          design: byRole("design"),
          progress: byRole("progress"),
          video: byRole("video"),
        },
      };
    });
}

/** Absolute paths of the files to upload for one media entry: the largest WebP, or the MP4 and its poster. */
export function sourceFiles(entry: LocalMedia): { main: string; poster?: string } {
  const root = repoRoot();
  const inPublic = (urlPath: string) => path.join(root, "public", urlPath);
  if (entry.role === "video") {
    if (!entry.src || !entry.poster) throw new Error(`${entry.slug}/${entry.name}: video entry without src or poster`);
    return { main: inPublic(entry.src), poster: inPublic(entry.poster) };
  }
  const largest = entry.srcset.at(-1);
  if (!largest) throw new Error(`${entry.slug}/${entry.name}: image entry with an empty srcset`);
  return { main: inPublic(largest.src) };
}

async function fileSize(file: string): Promise<number | undefined> {
  try {
    return (await stat(file)).size;
  } catch {
    return undefined;
  }
}

/** The Studio's rules (spec 22), applied before anything is uploaded. Returns every problem found. */
export async function checkSourceProjects(sources: SourceProject[]): Promise<string[]> {
  const problems: string[] = [];

  const numbers = sources.map((s) => s.project.number);
  for (const n of new Set(numbers)) {
    if (numbers.filter((x) => x === n).length > 1) problems.push(`number ${n} is used by more than one project`);
  }

  for (const { project, media } of sources) {
    const at = project.slug;
    for (const role of Object.keys(MEDIA_LIMITS) as MediaRole[]) {
      const { min, max } = MEDIA_LIMITS[role];
      const count = media[role].length;
      if (count < min || count > max) problems.push(`${at}: ${count} ${role} item(s), expected ${min}–${max}`);
    }

    const all = Object.values(media).flat();
    const names = all.map((m) => m.name);
    for (const entry of all) {
      const where = `${at}/${entry.name}`;
      if (!KEBAB_CASE.test(entry.name)) problems.push(`${where}: name is not kebab-case`);
      if (names.filter((n) => n === entry.name).length > 1) problems.push(`${where}: name is not unique in the project`);
      if (entry.alt.length < ALT_LENGTH.min || entry.alt.length > ALT_LENGTH.max) {
        problems.push(`${where}: alt is ${entry.alt.length} characters, expected ${ALT_LENGTH.min}–${ALT_LENGTH.max}`);
      }

      const files = sourceFiles(entry);
      const size = await fileSize(files.main);
      if (size === undefined) problems.push(`${where}: missing file ${files.main}`);
      if (entry.role === "video") {
        if (!files.main.endsWith(".mp4")) problems.push(`${where}: video is not an .mp4`);
        if (size !== undefined && size > MAX_VIDEO_BYTES) problems.push(`${where}: video is over 25 MB`);
        if (files.poster && (await fileSize(files.poster)) === undefined) problems.push(`${where}: missing poster ${files.poster}`);
      } else if (!files.main.endsWith(".webp")) {
        problems.push(`${where}: image is not a .webp`);
      }
    }
  }
  return problems;
}

/** Total bytes of the files `sourceFiles` returns for these entries. */
export async function totalBytes(entries: LocalMedia[]): Promise<number> {
  let total = 0;
  for (const entry of entries) {
    const { main, poster } = sourceFiles(entry);
    total += (await fileSize(main)) ?? 0;
    if (poster) total += (await fileSize(poster)) ?? 0;
  }
  return total;
}

export const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
