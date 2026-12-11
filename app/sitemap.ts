import type { MetadataRoute } from "next";
import { hasCaseStudy, getSiteUrl } from "@/lib/seo";
import { getProjects } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  if (base === null) return [];
  const paths = [
    "/",
    "/work",
    "/about",
    "/contact",
    ...getProjects().filter(hasCaseStudy).map((project) => `/work/${project.slug}`),
  ];
  return paths.map((path) => ({ url: `${base}${path === "/" ? "" : path}` }));
}
