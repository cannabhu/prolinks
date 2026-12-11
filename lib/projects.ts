import { z } from "zod";
import { company as companyContent } from "@/content/company";
import snapshot from "@/content/cms.generated.json";
import { site as siteContent } from "@/content/site";
import { team as teamContent } from "@/content/team";
import {
  CompanySchema,
  ProjectSchema,
  SiteConfigSchema,
  TeamMemberSchema,
  type Company,
  type Project,
  type ProjectSlug,
  type ProjectStatus,
  type Sector,
  type SiteConfig,
  type TeamMember,
} from "@/types/content";

// Parsed at module scope, so any invalid content value fails the build. Projects come from
// the Sanity snapshot, written only by `npm run cms:pull` (it runs before every build).
const projects: readonly Project[] = z
  .array(ProjectSchema)
  .parse(snapshot.projects)
  .toSorted((a, b) => a.number - b.number);
const company: Company = CompanySchema.parse(companyContent);
const team: readonly TeamMember[] = z.array(TeamMemberSchema).parse(teamContent);
const site: SiteConfig = SiteConfigSchema.parse(siteContent);

assertUnique(projects);

function assertUnique(list: readonly Project[]): void {
  for (const key of ["slug", "number"] as const) {
    const values = list.map((p) => p[key]);
    const duplicates = values.filter((value, i) => values.indexOf(value) !== i);
    if (duplicates.length > 0) {
      throw new Error(`content/cms.generated.json: duplicate project ${key}s: ${duplicates.join(", ")}`);
    }
  }
}

/** All projects, sorted by `number`. */
export function getProjects(): readonly Project[] {
  return projects;
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getProjectsBySector(sector: Sector): Project[] {
  return projects.filter((p) => p.sector === sector);
}

export function getProjectsByStatus(status: ProjectStatus): Project[] {
  return projects.filter((p) => p.status === status);
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}

/** Up to `count` other projects: same sector first, then by `number`. */
export function getRelatedProjects(slug: ProjectSlug, count = 3): Project[] {
  const current = getProject(slug);
  if (!current) throw new Error(`Unknown project slug: ${slug}`);
  const sameSector = (p: Project) => (p.sector === current.sector ? 0 : 1);
  return projects
    .filter((p) => p.slug !== slug)
    .toSorted((a, b) => sameSector(a) - sameSector(b) || a.number - b.number)
    .slice(0, count);
}

export function getCompany(): Company {
  return company;
}

export function getTeam(): readonly TeamMember[] {
  return team;
}

export function getSiteConfig(): SiteConfig {
  return site;
}
