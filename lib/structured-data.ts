import { isTodo } from "@/lib/content";
import { getSiteUrl } from "@/lib/seo";
import { getCompany, getSiteConfig } from "@/lib/projects";
import { mailtoHref, telHref } from "@/lib/contact-links";

/** One schema.org object for the home page. Omits any value that is unset or unknown. */
export function getOrganizationJsonLd(): Record<string, unknown> {
  const company = getCompany();
  const site = getSiteConfig();
  const url = getSiteUrl();
  const address = isTodo(site.address) || site.address.trim() === "" ? null : site.address.trim().replace(/,?\s*\n\s*/g, ", ");
  const sameAs = site.socials.map((social) => social.url);
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    name: company.name,
    foundingDate: String(company.founded),
    description: `${company.tagline} ${company.strapline}`,
    knowsAbout: company.capabilities,
    ...(url ? { url } : {}),
    ...(telHref(site.phone) ? { telephone: site.phone.trim() } : {}),
    ...(mailtoHref(site.email) ? { email: site.email.trim() } : {}),
    ...(address ? { address } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}
