import Link from "next/link";
import { MapPin } from "lucide-react";
import { ContactLink } from "@/components/layout/contact-link";
import { PillCta } from "@/components/ui/pill-cta";
import { MediaImage } from "@/components/ui/media-image";
import { Wordmark } from "@/components/ui/wordmark";
import { footerImage } from "@/content/footer";
import { navLinks } from "@/content/navigation";
import { directionsHref, getContactActions } from "@/lib/contact-links";
import { isTodo } from "@/lib/content";
import { findMediaPick } from "@/lib/media";
import { getCompany, getSiteConfig } from "@/lib/projects";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";
const columnTitle = "font-display text-xl font-extrabold uppercase tracking-tight text-ink";

export function SiteFooter() {
  const company = getCompany();
  const site = getSiteConfig();
  const actions = getContactActions(site);
  const showAddress = !isTodo(site.address);
  const image = findMediaPick(footerImage, "Footer");

  return (
    // --footer-img is the cut-out's width from xl. The columns keep clear of it with right padding:
    // its width plus a 2rem gap, minus the margin beside the max-w-7xl container.
    <footer className="relative xl:[--footer-img:clamp(20rem,32vw,30rem)]">
      <div className="relative bg-surface">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
          <PillCta href="/contact" className="whitespace-nowrap">
            Contact us now
          </PillCta>
        </div>

        <div
          className={`mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-24 md:grid-cols-3 md:px-8 ${image ? "xl:grid-cols-[1fr_auto_auto] xl:gap-16" : ""} ${image ? "xl:pr-[calc(var(--footer-img)_+_2rem_-_max(0px,(100vw_-_80rem)/2))]" : ""}`}
        >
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

      {/*
        As in the template (where a crane stands at the left): a cut-out at the right edge, standing
        on the page bottom and rising above the grey band. It sits on the right because the photo is
        cut straight on that side, which the viewport edge hides. Decorative, and xl up only: below
        xl there is no room beside the columns.
      */}
      {image && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 hidden w-(--footer-img) xl:block"
        >
          <MediaImage
            media={image}
            transparent
            sizes="(min-width:1280px) 30rem, 0px"
            className="h-auto w-full"
          />
        </div>
      )}
    </footer>
  );
}
