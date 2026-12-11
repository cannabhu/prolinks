import { getCover } from "@/lib/media";
import { getProjects } from "@/lib/projects";
import type { WorkItem } from "@/lib/work-filters";

export * from "@/lib/work-filters";

const STATUS_RANK = { ongoing: 0, completed: 1, unconfirmed: 2 } as const;

/**
 * All projects: ongoing first, then completed (newest year first), then unconfirmed by number.
 */
export function getWorkItems(): WorkItem[] {
  return getProjects()
    .toSorted((a, b) => {
      if (a.status !== b.status) return STATUS_RANK[a.status] - STATUS_RANK[b.status];
      if (a.status === "completed") return (b.year ?? 0) - (a.year ?? 0);
      return a.number - b.number;
    })
    .map(({ slug, title, location, sector, status, year }) => ({
      project: { slug, title, location, sector, status, year },
      cover: getCover(slug),
    }));
}
