// Shared by build-images.ts and build-video.ts: the one place that reads and
// writes content/media.generated.json.

import { access, readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import { LocalMediaSchema, MediaRoleSchema, type LocalMedia } from "../../types/content";
import { MANIFEST_PATH } from "./shared";

export async function exists(file: string): Promise<boolean> {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

const roleRank = (role: LocalMedia["role"]) => MediaRoleSchema.options.indexOf(role);

export function sortManifest(entries: LocalMedia[]): LocalMedia[] {
  return [...entries].sort(
    (a, b) =>
      a.slug.localeCompare(b.slug) || roleRank(a.role) - roleRank(b.role) || a.order - b.order,
  );
}

/** Every entry in the manifest, or [] when it does not exist yet. */
export async function readManifest(): Promise<LocalMedia[]> {
  if (!(await exists(MANIFEST_PATH))) return [];
  const raw: unknown = JSON.parse(await readFile(MANIFEST_PATH, "utf8"));
  return z.array(LocalMediaSchema).parse(raw);
}

/** Sorts, then writes with a trailing newline. */
export async function writeManifest(entries: LocalMedia[]): Promise<LocalMedia[]> {
  const sorted = sortManifest(entries);
  await writeFile(MANIFEST_PATH, JSON.stringify(sorted, null, 2) + "\n");
  return sorted;
}
