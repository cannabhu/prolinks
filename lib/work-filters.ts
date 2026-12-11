// Pure helpers for the /work filters. Imported by client components, so this file must never
// import content or `lib/media` / `lib/projects`: that would ship the whole snapshot to the browser.
import { SectorSchema, type GeneratedMedia, type Project, type Sector } from "@/types/content";

/** The fields a card shows. Items cross to a client component, so nothing else (no project copy) goes with them. */
export type ProjectCardData = Pick<Project, "slug" | "title" | "location" | "sector" | "status" | "year">;

export type WorkItem = { project: ProjectCardData; cover: GeneratedMedia };

export type WorkFilters = {
  sector: Sector | "all";
  status: "ongoing" | "completed" | "all";
};

/** Invalid or missing values become "all". "unconfirmed" is not a valid status filter. */
export function parseFilters(params: { get(name: string): string | null }): WorkFilters {
  const sector = SectorSchema.safeParse(params.get("sector"));
  const status = params.get("status");
  return {
    sector: sector.success ? sector.data : "all",
    status: status === "ongoing" || status === "completed" ? status : "all",
  };
}

export function filterItems(items: WorkItem[], filters: WorkFilters): WorkItem[] {
  return items.filter(
    ({ project }) =>
      (filters.sector === "all" || project.sector === filters.sector) &&
      (filters.status === "all" || project.status === filters.status),
  );
}

/** "" when both are "all", otherwise "?sector=…&status=…" with only the non-"all" keys. */
export function filtersToSearch(filters: WorkFilters): string {
  const params = new URLSearchParams();
  if (filters.sector !== "all") params.set("sector", filters.sector);
  if (filters.status !== "all") params.set("status", filters.status);
  const query = params.toString();
  return query ? `?${query}` : "";
}
