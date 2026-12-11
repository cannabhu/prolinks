# Architecture Context

## Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript (strict) | Static pages and routing. Every route is prerendered at build time |
| Styling | Tailwind CSS v4 | All styling, via CSS-variable tokens declared in `app/globals.css` `@theme` |
| Animation | Motion (`motion/react`) | Reveals, scroll-linked effects, layout and filter transitions, lightbox, counters |
| Smooth scroll | Lenis | Inertial page scroll. Disabled under reduced motion |
| Carousels | Embla (`embla-carousel-react`) | Hero slider and project image slider: touch, drag, keyboard |
| Icons | lucide-react | All UI icons |
| Content | TypeScript files + Zod | Company, team, site copy and the home / SEO image picks, validated at build |
| CMS | Sanity (Free plan), Studio in `studio/` | Projects, images and videos. Read once per build by `npm run cms:pull` into `content/cms.generated.json` (spec 24) |
| Media delivery | Sanity image CDN (`cdn.sanity.io`) | Responsive images by URL (`w`, `fit=max`, `auto=format`, `q=74`), share-image crops, MP4 files |
| Legacy media pipeline | sharp + `sips`, ffmpeg (Node scripts) | `media-source/` → `public/media/`. No longer read by the site; kept as the source for the production Sanity import, then retired (spec 24 Phase B) |
| Video helper | ffmpeg via `npm run video:compress` | Compresses a clip to an MP4 of 25 MB or less, plus a poster, for upload in the Studio |
| Hosting | Vercel (static) | Deploy, CDN, Vercel Analytics |

There is no database, no auth, no API routes and no runtime server work. The site never imports Sanity code and holds no token: Sanity is read only at build time.

## System Boundaries

- `app/`: routes, layouts and metadata only. Pages compose components and read from `content/`.
  - `app/dev/`: development-only preview (tokens, media checks, motion and UI patterns). It calls `notFound()` in production, so it is a static 404 in builds and is never linked.
- `components/`: UI only. Components take data as props and never hardcode facts or copy.
  - `components/layout/`: header, footer, mobile menu, contact bar, floating WhatsApp button
  - `components/motion/`: animation primitives (`MotionProvider`, `SmoothScroll`, `Reveal`, `ImageReveal`, `Parallax`, `Counter`)
  - `components/home/`: home sections and the shell list (`sections.ts`, `section-placeholder.tsx`)
  - `components/work/`, `components/about/`, `components/contact/`: sections for each page
  - `components/ui/`: shared presentational pieces (buttons, section heading, dot grid)
- `content/seo.ts` holds the default share image choice.
- `content/`: all copy and facts. These files are the only place text that describes Prolinks may appear.
- `lib/`: pure helpers: `contact-links.ts`, `media.ts` (look up media in the snapshot; `getMediaPick` for picks made in code, `findMediaPick` for optional decorative picks), `projects.ts` (queries such as by sector or status, and related projects), `work-filters.ts` (the `/work` filter helpers and types; client-safe, so it must never import content, `lib/media` or `lib/projects`), `work.ts` (`getWorkItems()`), `content.ts` (`isTodo()` and other content guards), `seo.ts` (`getSiteUrl()`, `pageMetadata()`, description and share-image helpers) and `structured-data.ts` (the home JSON-LD).
- `scripts/cms/`: `pull.ts` (`npm run cms:pull`, also the `prebuild` step), `schema.ts` (the GROQ query and its raw-result schema), `client.ts` (project, dataset and one published GROQ GET), `audit.ts` (`npm run cms:audit`, spec 25) and `gps.ts` (GPS detection in image and MP4 bytes; uses only `fetch`, `Uint8Array` and exifr, because the Studio imports it too). Never imported by the app.
- `scripts/video/compress.ts`: `npm run video:compress -- <file>`, a developer helper. Never imported by the app.
- `scripts/media/`: the legacy local pipeline, run manually with npm scripts. Never imported by the app. Kept until the production Sanity import (spec 24 Phase B).
- `scripts/audit/`: `npm run audit`, a post-build HTML check (SEO tags, headings, ids, images, accessible names, JS and CSS size) that reads `.next/server/app/`. Never imported by the app.
- `types/`: shared Zod schemas and inferred types (`types/content.ts`).
  - `types/content-values.ts`: the plain enum value lists (`SECTORS`, `PROJECT_STATUSES`, `MEDIA_ROLES`) that `types/content.ts` and the Studio both use. No imports.
- `studio/`: the Sanity Studio (spec 22), a separate package with its own `node_modules` and `tsconfig.json` (Sanity 7 needs React ≥ 19.3.1). It is excluded from the site's `tsconfig.json` and ESLint, never imported by the app, and deployed to Sanity's hosting with `sanity deploy`. The site reads its published content through `npm run cms:pull` (spec 24). `studio/scripts/` holds the spec 23 import and its check, which read the legacy local files and stay until the content is imported into the production Sanity project, and `prune-assets.ts` (`npm run assets:prune`, spec 25), which stays. The Studio's GPS check imports `../scripts/cms/gps.ts`, so `exifr` resolves from the root `node_modules`: run `npm install` at the root before building the Studio.
- `docs/editor-guide.md`: the guide for Prolinks staff who edit content in the Studio (spec 25). Written for non-technical readers; field names match the Studio labels.
- `public/media/<slug>/` and `public/media/og/`: legacy generated media. The site no longer references them; they stay until spec 24 Phase B.
- `media-source/<slug>/`: raw media, **gitignored**, read only by `scripts/media/`.

## Storage Model

- **Projects and media (source of truth): Sanity.** One `project` document per project, with its images (cover, hero, design, progress) and videos as Sanity assets. Editors publish in the Studio.
- **Snapshot:** `content/cms.generated.json` (`CmsSnapshotSchema`: `{ projects, media }`) is written only by `npm run cms:pull` from the published documents, and committed so typecheck, lint and `next dev` work offline. Every build refreshes it first. Media entries keep the `GeneratedMedia` shape: `srcset`, `poster` and `src` are `cdn.sanity.io` URLs, `width` / `height` are after the editor's crop, `blurDataURL` is Sanity's LQIP, hero images may set `homeOnly`, and images carry `og` (a 1200×630 JPEG crop).
- **Legacy (until spec 24 Phase B):** the items below are no longer read by the site. They are the source for importing the content into the production Sanity project.
- **Raw media:** `media-source/<slug>/…`. This is local only, never committed and never referenced by app code.
- **Curation:** `content/media-curation.ts` lists, for each slug, which raw files to publish and the role of each: `cover | hero | design | progress | video`.
- **Generated media:** `public/media/<slug>/<name>-<width>.webp` at widths 640, 1280 and 2048. A source narrower than a tier gets no larger tiers (no upscaling): its top file is the next tier up, capped at the source width. Videos are at `public/media/<slug>/<name>.mp4` with a poster at `<name>-poster.webp`. A `video` manifest entry has `src`, `poster`, an empty `srcset`, and the output `width` / `height`; read videos with `getVideos(slug)`, never `MediaImage`. A `video` curation row may set `clip: { start, seconds }`.
- **Media manifest:** `content/media.generated.json` is written by the pipeline and never edited by hand. Each entry holds slug, name, role, width, height, `blurDataURL`, `srcset` paths, and `alt` (copied from curation).
- **Copy:** project copy is in Sanity (`content/projects.ts` is the legacy source for the import). `content/company.ts`, `content/team.ts`, `content/site.ts`, `content/about.ts`, `content/home.ts`, `content/footer.ts` and `content/seo.ts` stay in code.

## Content Model (defined once, in `types/content.ts`)

- `ProjectSlug`: a kebab-case string. The original 11 are listed below (`OriginalProjectSlugSchema`, used only by the legacy pipeline and the import); new projects are added in the Studio.
- `Sector`: `"residential" | "commercial" | "institutional"`.
- `ProjectStatus`: `"completed" | "ongoing" | "unconfirmed"`. Use `unconfirmed` until the owner confirms the status. Projects with this status appear only in "All".
- `Project`: `slug`, `number` (display order, unique; PDF order 1–10, MR Biggs 11, new projects from 12), `title`, `subtitle`, `sector`, `location`, `funding?`, `status`, `year` (number, only if stated in the PDF, otherwise `null`), `roles` (non-empty string[]), `overview`, `scope`, `brief`, `process`, and `featured` (boolean). The four copy fields map to the PDF headings "Location and Project Type", "Prolinks' Role and Scope of Work", "The Brief or Challenge" and "Design and Construction Process".
- `MediaRole`: `"cover" | "hero" | "design" | "progress" | "video"`.
- `Company`: `name`, `founded`, `yearsOfExperience` (number, from the PDF's "over 25 years"; the UI adds "+"), `tagline`, `strapline`, `intro`, `whatWeDo`, `capabilities`, `sectorsServed`, `approach` (the last five are string[]).
- `TeamMember`: `slug`, `name`, `title`, `bio` (paragraphs), `qualifications`, `responsibilities?`, `experience`, `focus?`.
- `Testimonial`: `quote`, `name`, `role`.
- `SiteConfig`: `phone`, `whatsapp` (`"TODO"` or international digits only, for example `234…`), `whatsappMessage`, `email` (`"TODO"` or a valid email), `address`, `socials` (`{ label, url }[]`), `flags: { showTestimonials, showClientLogos }`, `testimonials` (`Testimonial[]`) and `clientNames` (string[]).
- Each schema is exported as `XSchema` with its inferred type `X`. Objects are `.strict()`. `lib/projects.ts` parses every content file at module scope.
- `GeneratedMedia` is the site's media entry (Sanity URLs); `LocalMedia` is the legacy manifest entry (`/media/` paths), used only by `scripts/media/` and `studio/scripts/`.

## Project Slugs (never changed once published)

| # | Slug | Sector | Source |
| --- | --- | --- | --- |
| 1 | `wings-of-shelter` | residential | PDF 01 |
| 2 | `fedpoly-ede-civil-engineering-lab` | institutional | PDF 02 |
| 3 | `hallmark-university` | institutional | PDF 03 |
| 4 | `hoslad-office-building` | commercial | PDF 04 |
| 5 | `sidi-ayokas-place` | commercial | PDF 05 |
| 6 | `bells-lecture-theatre` | institutional | PDF 06 |
| 7 | `bells-chemical-laboratory` | institutional | PDF 07 |
| 8 | `unilorin-faculty-of-law` | institutional | PDF 08 |
| 9 | `westgate-mall` | commercial | PDF 09 |
| 10 | `casa-victoria` | residential | PDF 10 |
| 11 | `mr-biggs-akobo` | commercial | no PDF entry. Copy is `TODO` |

`media-source/<slug>/` and `public/media/<slug>/` use the same slugs. New projects get their slug in the Studio, where it is locked once published.

## Contact Model

- Every contact URL is built by `lib/contact-links.ts`: `telHref()`, `mailtoHref()`, `whatsappHref(message?)`.
- WhatsApp uses `https://wa.me/<SiteConfig.whatsapp>?text=<encodeURIComponent(message)>`.
- Values come only from `content/site.ts`. While a value is `TODO`, the matching action renders as disabled in development and is hidden in production.

## Invariants

1. All copy and facts come from `content/`. Components and pages never hardcode text that describes Prolinks.
2. No invented facts. Anything not in `context/source/` is a `TODO` in `content/` and is listed in the tracker's Human Inputs Needed.
3. The app serves media only from the Sanity CDN, through `lib/media.ts` and the snapshot. Nothing outside `scripts/media/` references `media-source/`. An image picked in code (`content/home.ts`, `content/about.ts`, `content/seo.ts`) resolves through `getMediaPick`, which warns and falls back to a cover instead of failing the build. The footer cut-out (`content/footer.ts`) resolves through `findMediaPick`: when missing it warns and the footer shows no image.
4. Every contact action goes through `lib/contact-links.ts`.
   - Absolute URLs come only from `getSiteUrl()` (never invented; never localhost in production). When it is `null`, canonical, `og:url`, `og:image`, the sitemap entries and the robots `Sitemap:` line are omitted.
5. Every animation respects `prefers-reduced-motion`. Under reduced motion, content renders in its final state.
6. `"use client"` is added only to components that need interactivity, animation or browser APIs. Pages and sections stay server components where possible.
7. `Sector`, `ProjectStatus` and `MediaRole` values are never renamed. A project slug never changes once published (the Studio blocks it). The value lists are defined only in `types/content-values.ts`; the Zod schemas in `types/content.ts`.
