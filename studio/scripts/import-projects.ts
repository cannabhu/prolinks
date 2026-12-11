import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { getCliClient } from "sanity/cli";
import type { LocalMedia } from "../../types/content";
import { API_VERSION } from "../schemaTypes/constants";
import {
  HOME_ONLY_NAMES,
  checkSourceProjects,
  loadSourceProjects,
  mb,
  sourceFiles,
  totalBytes,
  type SourceProject,
} from "./source-content";

// Spec 23: import the 11 existing projects into Sanity.
//   npm run import -- --dry-run   check and print the plan; no uploads, no writes
//   npm run import                create projects that don't exist yet (skips existing ones)
//   npm run import -- --force     also replace existing projects (Studio edits to them are lost)
// Runs through `sanity exec --with-user-token`, so it uses your logged-in session: no token is stored.

const KNOWN_FLAGS = new Set(["--dry-run", "--force"]);
const flags = process.argv.slice(2).filter((arg) => arg !== "--");
const unknown = flags.filter((arg) => !KNOWN_FLAGS.has(arg));
if (unknown.length > 0) {
  console.error(`Unknown option(s): ${unknown.join(", ")}. Use --dry-run or --force.`);
  process.exit(1);
}
const dryRun = flags.includes("--dry-run");
const force = flags.includes("--force");

const client = getCliClient({ apiVersion: API_VERSION });

const documentId = (slug: string) => `project-${slug}`;

const counts = { uploaded: 0, reused: 0, uploadedBytes: 0, created: 0, replaced: 0, skipped: 0, failed: 0 };

type AssetKind = "image" | "file";

/** Upload a file, or reuse the asset Sanity already holds with the same content hash. Returns the asset id. */
async function assetFor(kind: AssetKind, file: string, filename: string): Promise<string> {
  const buffer = await readFile(file);
  const sha1 = createHash("sha1").update(buffer).digest("hex");
  const existing = await client.fetch<string | null>(`*[_type == $type && sha1hash == $sha1][0]._id`, {
    type: kind === "image" ? "sanity.imageAsset" : "sanity.fileAsset",
    sha1,
  });
  if (existing) {
    counts.reused += 1;
    return existing;
  }
  const asset =
    kind === "image"
      ? await client.assets.upload("image", buffer, { filename, preserveFilename: false, extract: ["lqip"] })
      : await client.assets.upload("file", buffer, { filename, preserveFilename: false, contentType: "video/mp4" });
  counts.uploaded += 1;
  counts.uploadedBytes += buffer.length;
  console.log(`    uploaded ${filename} (${mb(buffer.length)})`);
  return asset._id;
}

const reference = (id: string) => ({ _type: "reference", _ref: id });

async function imageItem(entry: LocalMedia, type: "projectImage" | "heroImage", withKey: boolean) {
  const { main } = sourceFiles(entry);
  const assetId = await assetFor("image", main, `${entry.name}.webp`);
  return {
    _type: type,
    ...(withKey ? { _key: entry.name } : {}),
    asset: reference(assetId),
    alt: entry.alt,
    name: entry.name,
    ...(type === "heroImage" ? { homeOnly: HOME_ONLY_NAMES.includes(entry.name) } : {}),
  };
}

async function videoItem(entry: LocalMedia) {
  const { main, poster } = sourceFiles(entry);
  if (!poster) throw new Error(`${entry.slug}/${entry.name}: no poster`);
  const fileId = await assetFor("file", main, `${entry.name}.mp4`);
  const posterId = await assetFor("image", poster, `${entry.name}-poster.webp`);
  return {
    _type: "projectVideo",
    _key: entry.name,
    file: { _type: "file", asset: reference(fileId) },
    poster: { _type: "image", asset: reference(posterId) },
    alt: entry.alt,
    name: entry.name,
  };
}

/** Sequential on purpose: one upload at a time, in order, with readable progress. */
async function mapInOrder<T, R>(items: T[], fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (const item of items) out.push(await fn(item));
  return out;
}

async function buildDocument({ project, media }: SourceProject) {
  const cover = media.cover[0];
  if (!cover) throw new Error(`${project.slug}: no cover`);
  const list = <R>(items: R[]) => (items.length > 0 ? items : undefined);

  return {
    _id: documentId(project.slug),
    _type: "project",
    title: project.title,
    slug: { _type: "slug", current: project.slug },
    number: project.number,
    subtitle: project.subtitle,
    sector: project.sector,
    status: project.status,
    location: project.location,
    ...(project.funding !== undefined ? { funding: project.funding } : {}),
    ...(project.year !== null ? { year: project.year } : {}),
    roles: project.roles,
    overview: project.overview,
    scope: project.scope,
    brief: project.brief,
    process: project.process,
    featured: project.featured,
    cover: await imageItem(cover, "projectImage", false),
    heroImages: await mapInOrder(media.hero, (m) => imageItem(m, "heroImage", true)),
    designImages: list(await mapInOrder(media.design, (m) => imageItem(m, "projectImage", true))),
    progressImages: list(await mapInOrder(media.progress, (m) => imageItem(m, "projectImage", true))),
    videos: list(await mapInOrder(media.video, videoItem)),
  };
}

async function main() {
  const sources = await loadSourceProjects();
  const problems = await checkSourceProjects(sources);
  if (problems.length > 0) {
    console.error(`Checks failed (${problems.length}). Nothing was uploaded or written:`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exitCode = 1;
    return;
  }

  const ids = sources.map((s) => documentId(s.project.slug));
  const existing = new Set(
    await client.fetch<string[]>(`*[_id in $ids || _id in $drafts]._id`, { ids, drafts: ids.map((id) => `drafts.${id}`) }),
  );
  const exists = (slug: string) => existing.has(documentId(slug)) || existing.has(`drafts.${documentId(slug)}`);

  const allEntries = sources.flatMap((s) => Object.values(s.media).flat());
  const fileCount = allEntries.reduce((n, m) => n + (m.role === "video" ? 2 : 1), 0);
  console.log(
    `${dryRun ? "[dry run] " : ""}${sources.length} projects, ${allEntries.length} media entries, ${fileCount} files, ${mb(await totalBytes(allEntries))}. Checks passed.`,
  );
  for (const { project, media } of sources) {
    const status = exists(project.slug) ? (force ? "replace" : "skip (exists)") : "create";
    const parts = (Object.keys(media) as (keyof typeof media)[]).map((role) => `${role} ${media[role].length}`).join(", ");
    console.log(`  ${String(project.number).padStart(2)} ${project.slug}: ${status} (${parts})`);
  }
  if (dryRun) return;

  const toReplace = sources.filter((s) => exists(s.project.slug));
  if (force && toReplace.length > 0) {
    console.warn(`--force: replacing ${toReplace.length} existing project(s). Edits made in the Studio to them are lost.`);
  }

  for (const source of sources) {
    const { slug } = source.project;
    if (exists(slug) && !force) {
      counts.skipped += 1;
      continue;
    }
    console.log(`  ${slug}`);
    try {
      const doc = await buildDocument(source);
      if (exists(slug)) {
        await client.createOrReplace(doc);
        // A leftover draft would hide the replaced version in the Studio.
        await client.delete(`drafts.${doc._id}`).catch(() => undefined);
        counts.replaced += 1;
      } else {
        await client.createIfNotExists(doc);
        counts.created += 1;
      }
    } catch (error) {
      counts.failed += 1;
      console.error(`    failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  console.log(
    `Done. Assets: ${counts.uploaded} uploaded (${mb(counts.uploadedBytes)}), ${counts.reused} reused. ` +
      `Projects: ${counts.created} created, ${counts.replaced} replaced, ${counts.skipped} skipped, ${counts.failed} failed.`,
  );
  if (counts.failed > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
