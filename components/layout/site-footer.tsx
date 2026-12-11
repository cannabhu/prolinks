import Link from "next/link";
import { MapPin } from "lucide-react";
import { ContactLink } from "@/components/layout/contact-link";
import { PillCta } from "@/components/ui/pill-cta";
import { Wordmark } from "@/components/ui/wordmark";
import { navLinks } from "@/content/navigation";
import { directionsHref, getContactActions } from "@/lib/contact-links";
import { isTodo } from "@/lib/content";
import { getCompany, getSiteConfig } from "@/lib/projects";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const columnTitle = "font-display text-xl font-extrabold uppercase tracking-tight text-ink";

export function SiteFooter() {
  const company = getCompany();
  const site = getSiteConfig();
  const actions = getContactActions(site);
  const showAddress = !isTodo(site.address);

  return (
    <footer>
      <div className="relative bg-surface">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
          <PillCta href="/contact">Contact us now</PillCta>
        </div>

        <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-24 md:grid-cols-3 md:px-8">
          <div>
            <Wordmark />
            <p className="mt-6 font-display text-lg font-bold uppercase leading-tight tracking-tight text-ink">
              {company.tagline}
            </p>
            <p className="mt-3 text-base leading-relaxed text-copy">{company.strapline}</p>
          </div>

          <nav aria-label="Explore">
            <h2 className={columnTitle}>Explore</h2>
            <ul className="mt-4 flex flex-col">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`inline-flex min-h-11 items-center font-display font-bold uppercase tracking-tight text-copy transition-colors hover:text-ink motion-reduce:transition-none ${focusRing}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={columnTitle}>Contact</h2>
            <ul className="mt-4 flex flex-col">
              {actions.map((action) => (
                <li key={action.kind}>
                  <ContactLink action={action} showDisplay className="text-ink normal-case" />
                </li>
              ))}
              {showAddress && (
                <li>
                  <a
                    href={directionsHref(site.address) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex min-h-11 items-start gap-2 py-2.5 text-copy ${focusRing}`}
                  >
                    <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />
                    <address className="whitespace-pre-line not-italic">{site.address}</address>
                  </a>
                </li>
              )}
              {site.socials.map((social) => (
                <li key={social.url}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center font-display font-bold uppercase tracking-tight text-copy ${focusRing}`}
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-ink text-base">
        <p className="mx-auto max-w-7xl px-5 py-4 text-sm md:px-8">
          © {new Date().getFullYear()} {company.name}. Est. {company.founded}.
        </p>
      </div>
    </footer>
  );
}
