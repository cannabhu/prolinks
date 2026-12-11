import type { ProjectSlug } from "@/types/content";

// The share image for the home, work, about and contact pages. An unviewed choice; the owner can swap it.
export const seoContent = {
  defaultImage: { slug: "casa-victoria", name: "corner-view" },
} as const satisfies { defaultImage: { slug: ProjectSlug; name: string } };
