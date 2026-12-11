# Roadmap

Specs are written 1–3 at a time, just before they are built. Later lines may change based on what was actually built (see `progress-tracker.md`).

## Phase 1 — Foundation

- **01-project-scaffold**: Next.js 16 + TS strict + Tailwind v4 tokens + fonts + lint, with a token preview page.
  - Layer: infra
  - Depends on: none
  - Defers to later: content (02), media (03–04), header and footer (05), motion (06)
- **02-content-model**: Zod schemas plus `content/` files for the 11 projects, company, team and site config, and `lib/projects.ts` / `lib/content.ts`.
  - Layer: content
  - Depends on: 01
  - Defers to later: media references (03), any rendering (07+)
- **03-media-pipeline-images**: HEIC → JPG via `sips`, `content/media-curation.ts`, sharp → WebP 640/1280/2048 + blur + `media.generated.json`, plus `lib/media.ts` and `media-image.tsx`.
  - Layer: infra
  - Depends on: 01, 02
  - Defers to later: video (04), galleries (15)
- **04-media-pipeline-video**: install ffmpeg, transcode curated clips to web MP4 (≤ 8 MB, muted, faststart) + WebP poster, and add entries to the manifest.
  - Layer: infra
  - Depends on: 03
  - Defers to later: the video player UI (16)
- **05-site-chrome**: `lib/contact-links.ts`, header + mobile menu, footer, mobile contact bar, floating WhatsApp button, root layout.
  - Layer: UI
  - Depends on: 01, 02
  - Defers to later: page transitions (19)
- **06-motion-foundation**: `SmoothScroll` (Lenis), `Reveal`, `ImageReveal`, `Counter`, reduced-motion handling, and a demo on the preview page.
  - Layer: UI
  - Depends on: 01
  - Defers to later: using them in sections (07+)

## Phase 2 — Home (shell then content)

- **07-home-shell**: the `/` route with anchored empty sections in their final order, plus `section-heading`, `arrow-button` and `dot-grid` in `components/ui/` (`pill-cta` already exists from spec 05).
  - Layer: UI
  - Depends on: 05, 06
  - Defers to later: section content (08–12)
- **08-home-hero**: hero headline line reveal, pill CTA to `/work`, image with parallax, and a floating Embla slider of featured projects.
  - Layer: UI
  - Depends on: 03, 07
  - Defers to later: none
- **09-home-services-about**: five capability pillars from the About PDF, plus the "25+ years" highlight block and about teaser linking to `/about`.
  - Layer: UI
  - Depends on: 07
  - Defers to later: the full about page (17)
- **10-home-sectors-current-work**: three sector cards linking to `/work?sector=` and the "Current Work" grid (projects with `status: "ongoing"`).
  - Layer: UI
  - Depends on: 03, 07
  - Defers to later: filtering logic (13)
- **11-home-previous-work-stats**: "Previous Work" mosaic (completed projects) and count-up stat tiles using only real facts.
  - Layer: UI
  - Depends on: 03, 06, 07
  - Defers to later: none
- **12-home-testimonial-client-slots-cta**: testimonial carousel and client strip rendered only when `flags.showTestimonials` / `flags.showClientLogos` are on (both off), plus the contact CTA band.
  - Layer: UI
  - Depends on: 05, 07
  - Defers to later: real testimonials (human input)

## Phase 3 — Work

- **13-work-index**: `/work` grid of project cards, sector and status filters synced to `?sector=&status=`, and layout-animated reflow.
  - Layer: UI
  - Depends on: 03, 06
  - Defers to later: detail pages (14)
- **14-project-detail-hero-case-study**: `/work/[slug]` static params, back link, Embla hero slider, meta (location, sector, year, funding), case-study copy and role chips.
  - Layer: UI
  - Depends on: 03, 13
  - Defers to later: galleries (15), video and related work (16)
- **15-project-gallery-lightbox**: `design` image gallery, "Process of construction" `progress` grid, and a keyboard-operable lightbox that opens with a fade and scale (no `layoutId` zoom).
  - Layer: UI
  - Depends on: 14
  - Defers to later: none
- **16-project-video-related**: video section (poster, click to play, `preload="none"`), "Related Work" of 3 projects in the same sector, and the CTA band.
  - Layer: UI
  - Depends on: 04, 14
  - Defers to later: none

## Phase 4 — About and Contact

- **17-about-page**: company story, What We Do, Our Approach, and 4 team profiles (monogram avatars until photos arrive).
  - Layer: UI
  - Depends on: 02, 07
  - Defers to later: headshots (human input)
- **18-contact-page**: Call, WhatsApp and Email action cards, office address with a "Get directions" link, and hours (if supplied).
  - Layer: UI
  - Depends on: 05
  - Defers to later: none

## Phase 5 — Polish and hardening

- **19-page-transitions-polish**: route transitions, header scroll state and hover refinements.
  - Layer: UI
  - Depends on: 08–18
  - Defers to later: none
- **20-performance-a11y-pass**: Lighthouse budgets, LCP priority, `sizes` audit, bundle check, keyboard and screen-reader pass, 404 page.
  - Layer: hardening
  - Depends on: 19
  - Defers to later: none

## Phase 6 — Go-to-market

- **21-seo-metadata**: per-page metadata, OG images, `sitemap.ts`, `robots.ts`, JSON-LD (`Organization` + `HomeAndConstructionBusiness`).
  - Layer: content
  - Depends on: 20
  - Defers to later: domain (human input)

## Phase 7 — CMS (Sanity, Free plan)

Added 2026-12-10 so staff can add portfolios (photos and videos) without code. All 11 projects move to Sanity; videos are pre-compressed MP4s stored as Sanity files.

- **22-cms-studio**: separate `studio/` package (Sanity 7), `project` schema mirroring `ProjectSchema` with media fields and validation, hosted Studio.
  - Layer: infra
  - Depends on: 02
  - Defers to later: import (23), site integration (24), publish flow (25)
- **23-cms-import**: idempotent script that uploads the 11 projects and their curated, already-processed media (largest WebP, MP4 + poster).
  - Layer: content
  - Depends on: 22
  - Defers to later: site reading from Sanity (24)
- **24-cms-site-integration**: build-time snapshot (`cms:pull` → `content/cms.generated.json`), `lib/` reads it, Sanity CDN `srcset`, OG from Sanity, retire the local media pipeline and `public/media/<slug>/`.
  - Layer: content
  - Depends on: 23
  - Defers to later: publish → rebuild (25)
- **25-cms-audit-and-guide**: `cms:audit` (GPS in originals, sizes, alt, picks, unused assets, Free-plan use), `assets:prune` in `studio/`, a Studio check that blocks GPS photos, and the editor guide `docs/editor-guide.md`. The publish webhook moved to 26 (it needs the host's deploy hook).
  - Layer: infra
  - Depends on: 24
  - Defers to later: none

## Phase 8 — Launch

- **26-deploy**: host project (Vercel Hobby is non-commercial: use Pro, or a free host that allows commercial use), analytics, production check of contact links, domain hookup (TODO), and the publish flow: a Sanity webhook (filter `_type == "project"`, create / update / delete, published only; the Free plan allows 2) calling the host's deploy hook, then the editor guide's "Publish and go live" section updated.
  - Layer: infra
  - Depends on: 21, 24
  - Defers to later: none

## Open Questions exposed by the roadmap

- Current vs previous work needs a confirmed `status` for 6 projects (see tracker). Until then, only Casa Victoria is "ongoing", and only Bells Lecture Theatre, Bells Chemical Laboratory and UNILORIN are "completed".
- Logo: until an SVG is supplied, the header uses a text wordmark ("PROLINKS" in Montserrat 800 with a `bg-brand` block).
