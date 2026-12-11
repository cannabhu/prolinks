import type { Metadata } from "next";
import { seoContent } from "@/content/seo";
import { isTodo } from "@/lib/content";
import { getCover, getMediaPick } from "@/lib/media";
import { getCompany } from "@/lib/projects";
import type { Project, ProjectSlug } from "@/types/content";

let warned = false;

/**
 * The public origin, or `null` when it is unknown in a production build.
 * Order: `NEXT_PUBLIC_SITE_URL`, Vercel's production URL, then localhost outside production.
 * Never returns localhost in production.
 */
export function getSiteUrl(): string | null {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    const withProtocol = /^https?:\/\//i.test(explicit) ? explicit : `https://${explicit}`;
    return withProtocol.replace(/\/+$/, "");
  }
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  if (process.env.NODE_ENV !== "production") return "http://localhost:3000";
  if (!warned) {
    warned = true;
    console.warn("NEXT_PUBLIC_SITE_URL is not set: canonical URLs, the sitemap and robots.txt sitemap line are omitted.");
  }
  return null;
}

/** Cuts at the last space before `max - 1` and appends an ellipsis, when `text` is longer than `max`. */
export function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max - 1);
  const space = slice.lastIndexOf(" ");
  return `${(space > 0 ? slice.slice(0, space) : slice).trimEnd()}…`;
}

/** "a", "a and b", "a, b and c". */
export function joinList(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** True when any case-study section has real copy. */
export function hasCaseStudy(project: Project): boolean {
  return [project.overview, project.scope, project.brief, project.process].some((value) => !isTodo(value));
}

export function projectDescription(project: Project): string {
  if (!isTodo(project.overview)) return truncate(project.overview);
  return `${project.title} in ${project.location}, a ${project.sector} project by ${getCompany().name}.`;
}

export type OgImage = { url: string; width: 1200; height: 630; alt: string };

/** A 1200×630 JPEG crop from the Sanity CDN (`og` in the snapshot): an absolute URL. */
export function getOgImage(slug: ProjectSlug | "default"): OgImage {
  const media = slug === "default" ? getMediaPick(seoContent.defaultImage, "Default share image") : getCover(slug);
  if (!media.og) throw new Error(`No share image for ${media.slug}/${media.name} in content/cms.generated.json`);
  return { url: media.og, width: 1200, height: 630, alt: media.alt };
}

type PageMetadataInput = {
  title: Metadata["title"];
  description: string;
  path: string;
  image: OgImage;
  noindex?: boolean;
};

/**
 * A relative `path` resolves through `metadataBase`; image URLs are absolute (Sanity CDN). When
 * the site URL is unknown (production without a domain) both are left out, so Next never writes
 * a localhost URL.
 */
export function pageMetadata({ title, description, path, image, noindex }: PageMetadataInput): Metadata {
  const company = getCompany();
  const known = getSiteUrl() !== null;
  const text = typeof title === "string" ? title : title && "absolute" in title ? title.absolute : undefined;
  const shared = text ?? undefined;
  return {
    title,
    description,
    ...(known ? { alternates: { canonical: path } } : {}),
    openGraph: {
      type: "website",
      siteName: company.name,
      title: shared,
      description,
      ...(known ? { url: path, images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: shared,
      description,
      ...(known ? { images: [image] } : {}),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
