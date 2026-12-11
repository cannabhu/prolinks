// Plain value lists for the content enums, with no imports, so both the site
// (`types/content.ts` builds the Zod enums from them) and the Sanity Studio
// (`studio/`) use one definition. Values are never renamed
// (architecture-context.md → Invariants).

export const SECTORS = ["residential", "commercial", "institutional"] as const;

export const PROJECT_STATUSES = ["completed", "ongoing", "unconfirmed"] as const;

export const MEDIA_ROLES = ["cover", "hero", "design", "progress", "video"] as const;
