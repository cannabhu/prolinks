Add search and sharing metadata, all sourced from `content/`:
- titles, descriptions and canonical URLs for every page
- Open Graph and Twitter cards with real 1200×630 images
- `sitemap.xml`, `robots.txt` and one JSON-LD block on the home page
- a stopgap favicon and a clearer home link label

No domain exists yet, so no absolute URL is ever invented. This replaces the temporary `metadata` in `app/layout.tsx`.

## What to Install

- All required packages are already installed (`sharp` makes the share images).

## Implementation

1. Site URL: create `lib/seo.ts`
   - `getSiteUrl(): string | null`, in this order: `NEXT_PUBLIC_SITE_URL` (trim a trailing slash, add `https://` if no protocol), then `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` when set (Vercel sets it), then `http://localhost:3000` when `NODE_ENV !== "production"`, otherwise `null`. When it returns `null` in a production build, `console.warn` once that `NEXT_PUBLIC_SITE_URL` is not set. **Never fall back to `localhost` in production output.**
   - Create `.env.example` with a commented `NEXT_PUBLIC_SITE_URL=` line (`.gitignore` already allows it).

2. Content: create `content/seo.ts`
   - `seoContent = { defaultImage: { slug: "casa-victoria", name: "corner-view" } } as const`: the share image for the home, work, about and contact pages. It is an unviewed choice; the owner can swap it.

3. Metadata helpers: continue `lib/seo.ts`
   - `truncate(text, max = 160)`: if `text` is longer than `max`, cut at the last space before `max - 1` and append `…`.
   - `hasCaseStudy(project)`: true when any of `overview`, `scope`, `brief`, `process` is not `isTodo`.
   - `projectDescription(project)`: `truncate(project.overview)` when the overview is not a TODO, otherwise `` `${project.title} in ${project.location}, a ${project.sector} project by ${company.name}.` ``.
   - `getOgImage(slug)`: `{ url: "/media/og/<slug>.jpg", width: 1200, height: 630, alt }`, with `alt` taken from that project's cover in the manifest. `getOgImage("default")` uses `seoContent.defaultImage`'s media alt.
   - `pageMetadata({ title, description, path, image, noindex? }): Metadata`: sets `title`, `description`, `alternates.canonical = path`, `openGraph` (`type: "website"`, `siteName`, `title`, `description`, `url: path`, `images`), `twitter` (`card: "summary_large_image"`, same text and image) and `robots: { index: false, follow: true }` when `noindex`. Relative paths resolve through `metadataBase` (step 5).
   - All words come from `content/` (`company`, `navLinks`, projects, `getContactActions()` kinds). The only literals are connecting words such as "Browse" and "Contact".

4. Share images: create `scripts/media/build-og.ts` (`npm run media:og`)
   - For `default` and each of the 11 slugs, read the published `<cover name>-<largest width>.webp` from `public/media/<slug>/` (via the manifest), and write `public/media/og/<slug>.jpg` (and `default.jpg`) with sharp: `.resize(1200, 630, { fit: "cover", position: sharp.strategy.attention })`, JPEG quality 82, no metadata. Skip outputs newer than their source. Print sizes. Each file should be 250 KB or less (lower the quality to 76 if one isn't). Commit the outputs. They live under `public/media/`, so invariant 3 still holds.
   - `westgate-mall` (1080 wide) and `hallmark-university` (1280×720) are small sources: note in the tracker that their share images are slightly upscaled.

5. Root and page metadata
   - `app/layout.tsx`: remove the temporary-exception comment. Export `metadata` with `metadataBase` (from `getSiteUrl()`, omitted when `null`), `title: { default: company.name, template: \`%s | ${company.name}\` }`, `description` (`${company.tagline} ${company.strapline}`), and the default Open Graph and Twitter fields.
   - Per page, using `pageMetadata`:
     - `/` (`app/page.tsx`): `title: { absolute: company.name }`, the tagline and strapline description, path `/`, default image.
     - `/work`: title from the Work label in `content/navigation.ts`, description `Browse ${count} projects across ${sectors joined with commas and "and"} sectors by ${company.name}.` (count and sectors computed from `getProjects()`), canonical `/work` (so filter URLs aren't indexed separately), default image.
     - `/work/[slug]`: `generateMetadata` (await `params`), title `project.title`, `projectDescription`, path `/work/<slug>`, `getOgImage(slug)`, and `noindex` when `!hasCaseStudy(project)` (today only `mr-biggs-akobo`).
     - `/about`: the About label, `truncate(company.intro[0])`, default image.
     - `/contact`: the Contact label, `Contact ${company.name} by ${available action labels, lowercased, joined}.` computed from `getContactActions()` (production-filtered), default image.
   - Don't add a `metadata` export to `app/not-found.tsx`.

6. JSON-LD: create `lib/structured-data.ts` and `components/seo/json-ld.tsx`; render on `/` only
   - One object with `@context: "https://schema.org"`, `@type: "HomeAndConstructionBusiness"`, `name`, `foundingDate: String(company.founded)`, `description` (tagline and strapline), `knowsAbout: company.capabilities`, and, only when set (`!isTodo`) or known: `url` (site URL), `telephone`, `email`, `address` (the address text with newlines replaced by ", "), `sameAs` (the URLs in `site.socials`, if any).
   - **No** geo coordinates, opening hours, ratings, reviews, price range or logo (none exist in the content).
   - `JsonLd` renders `<script type="application/ld+json" dangerouslySetInnerHTML>` with `JSON.stringify(data).replace(/</g, "\\u003c")`.

7. Sitemap and robots: create `app/sitemap.ts` and `app/robots.ts`
   - `sitemap`: when `getSiteUrl()` is `null`, return `[]`. Otherwise `/`, `/work`, `/about`, `/contact` and `/work/<slug>` for every project with `hasCaseStudy`, as absolute URLs. No `lastModified`, priority or change frequency.
   - `robots`: `rules: { userAgent: "*", allow: "/" }` and `sitemap` only when the site URL is known.

8. Stopgap favicon: create `app/icon.svg`
   - A 32×32 SVG: a brand-yellow rounded square with a black bold "P" (the same mark as the wordmark). Hex colors are fine in this `.svg` file, which is not TSX. Note in the tracker that it is temporary until the owner supplies the real logo and favicon (Human Inputs). This removes the `/favicon.ico` 404 that costs Best Practices.

9. Link label: edit `components/home/about-teaser.tsx`
   - Change the `TextLink` label from "Read more" to "Read more about us" (Lighthouse SEO flags the bare phrase). Change nothing else.

10. Extend the audit: edit `scripts/audit/html.ts`
    - For each page, also check: a non-empty `<title>` (warn above 70 characters), unique across pages; a `meta[name=description]` of 50–160 characters, unique across pages; `og:title`, `og:description`, `og:image` and `twitter:card`; a canonical link when the site URL is known; no `TODO` and no `localhost` in the `<head>` of a production build; valid JSON in the home page's `ld+json`; `noindex` present exactly on `mr-biggs-akobo`.

11. Docs: update `architecture-context.md` (`lib/seo.ts`, `content/seo.ts`, `public/media/og/`), `context/progress-tracker.md` (Environment Variables table: `NEXT_PUBLIC_SITE_URL` and the Vercel fallback), and `code-standards.md` if a new rule applies.

## Scope Limits

- Don't invent a domain, a verification token, geo data, opening hours, ratings, reviews, a logo URL or social profiles.
- Don't add analytics (spec 22), hreflang, breadcrumbs JSON-LD, RSS or an `/dev` entry.
- Don't change page content other than the one link label. Don't touch the animation behavior (the slow reveal LCP is an Open Question for the owner).
- Don't change the media manifest or the existing WebP pipeline.
- Don't add a runtime dependency. Don't render `"TODO"` in any metadata.

## Notes

- Read `lib/contact-links.ts`, `content/navigation.ts`, the Next metadata docs for the installed version (`generateMetadata`, `metadataBase`, `sitemap`, `robots`, file-based `icon`) and the spec log's "Next to generate" for 21 first.
- Update `context/progress-tracker.md` when done and tick 21, with Lighthouse SEO before (82–91) and after.

## Check When Done

- `npm run media:og` makes 12 JPEGs of 1200×630 under `public/media/og/`, each 250 KB or less, and a second run skips them all.
- With `NEXT_PUBLIC_SITE_URL=https://example.test` set temporarily (never committed): canonical, `og:url`, `og:image`, the sitemap and the robots `Sitemap:` line use it. With `VERCEL_PROJECT_PRODUCTION_URL=foo.vercel.app` they use `https://foo.vercel.app`. With neither set, a production build prints the warning, has no `localhost` anywhere in the output, an empty sitemap and no `Sitemap:` line.
- Titles and descriptions are unique and match step 5. `wings-of-shelter`'s description is its overview verbatim, `hallmark-university`'s ends in `…` within 160 characters, and `mr-biggs-akobo` has the fallback description, `noindex` and no sitemap entry. The sitemap has 14 URLs.
- `/` has valid JSON-LD with the name, `foundingDate: "2001"`, telephone, email and address, and no geo, hours or rating. Setting the phone to `"TODO"` temporarily removes the `telephone` key.
- `/robots.txt`, `/sitemap.xml` and `/icon.svg` return 200. `/dev` isn't listed. No `/favicon.ico` 404 in the console.
- The home link reads "Read more about us". Lighthouse SEO is 95 or more on the five pages where it ran (record before and after).
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck`, `npm run lint` and `npm run audit` pass.
