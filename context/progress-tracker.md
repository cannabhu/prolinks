# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes. Rewrite the header fields every time, so they never go stale.

## Current Phase

- Phase 7: CMS (Sanity). The site reads projects and media from Sanity (spec 24 Phase A, done and confirmed in the browser 2026-12-11). Spec 24 Phase B is on hold until the content is in the production Sanity project. Spec 25 is built (2026-12-11); the owner's Studio test and guide read-through are left. Deploy (with the publish webhook) is spec 26.

## Current Goal

- 25-cms-audit-and-guide: the owner runs the GPS test in the Studio (deploy the Studio first: `npm run deploy` in `studio/`), reads `docs/editor-guide.md`, and fills its TODOs (Studio address, contacts).
- In parallel, owner items: the Studio checks for specs 22 and 23, the production Sanity account, and the hosting choice for spec 26.

## Roadmap

Full detail is in `context/roadmap.md`. Tick each spec as it is completed.

- [x] 01-project-scaffold
- [x] 02-content-model
- [x] 03-media-pipeline-images
- [x] 04-media-pipeline-video
- [x] 05-site-chrome
- [x] 06-motion-foundation
- [x] 07-home-shell
- [x] 08-home-hero
- [x] 09-home-services-about
- [x] 10-home-sectors-current-work
- [x] 11-home-previous-work-stats
- [x] 12-home-testimonial-client-slots-cta
- [x] 13-work-index
- [x] 14-project-detail-hero-case-study
- [x] 15-project-gallery-lightbox
- [x] 16-project-video-related
- [x] 17-about-page
- [x] 18-contact-page
- [x] 19-page-transitions-polish
- [x] 20-performance-a11y-pass
- [x] 21-seo-metadata
- [ ] 22-cms-studio (built and deployed; the owner's Studio walk-through is left)
- [ ] 23-cms-import (run 2026-12-10, `import:verify` passes; the owner's Studio check is left)
- [ ] 24-cms-site-integration (Phase A done 2026-12-11; Phase B on hold)
- [ ] 25-cms-audit-and-guide (built 2026-12-11; the owner's Studio test and guide read-through are left)
- [ ] 26-deploy

## Completed

- Setup (2026-12-01): created the repo and `git init`. Moved PDFs to `context/source/` and templates to `context/design-templates/`. Moved 403 raw media files into `media-source/<slug>/` (11 folders, gitignored; per-folder counts verified). Wrote the context pack, the roadmap and specs 01–03.
- 01-project-scaffold (2026-12-01): Next.js 16.4.6, React 19.3.0, Tailwind 4.3.3 (`@tailwindcss/postcss`), TypeScript strict + `noUncheckedIndexedAccess`, ESLint 9 (`next/core-web-vitals` + `next/typescript`), `tsx`. Tokens in `app/globals.css` `@theme` (6 colors, 2 fonts, no dark mode). Montserrat 500/700/800 + Poppins 400/500 via `next/font/google`. `/` is a temporary token preview (replaced in spec 07). `build`, `typecheck` and `lint` pass; `next dev` serves `/`.
  - Deviations:
    - `create-next-app` rejects `.scaffold-tmp` as a project name (npm names can't start with a period), so the scaffold ran in `.scaffold-tmp/prolinks-portfolio` and was merged from there.
    - create-next-app 16.4 now wires Tailwind through `@tailwindcss/turbopack` (a `turbopack.rules` loader in `next.config.ts`). It was replaced with the spec's `@tailwindcss/postcss` plus `postcss.config.mjs`, which is the setup in the bundled Next docs.
    - The scaffold's `next.config.ts` also enabled `cacheComponents: true` and `partialPrefetching: true`. Both were removed: with Cache Components on, `export const dynamicParams = false` fails the build, and `code-standards.md` requires it for `/work/[slug]`.
    - Added `agentRules: false` to `next.config.ts`. Without it, `next dev` writes a managed block into `AGENTS.md` whenever it detects an AI agent.
    - `app/layout.tsx` types `children` as `Readonly<{ children: ReactNode }>` instead of the scaffold's global `LayoutProps<"/">`. That type is generated into `.next/`, so `npm run typecheck` failed on a clean checkout.
    - `@tailwindcss/postcss` is pinned to `4.3.3` to match `tailwindcss`.
  - Discarded from the scaffold: `AGENTS.md` (Next's managed agent-rules block; ours already covers it), `README.md`, `.gitignore` (missing lines were appended to ours), the `.next/` build cache, `app/favicon.ico` (Next default; the real favicon is a Human Input), `public/{file,globe,next,vercel,window}.svg`. `public/` was empty and has been removed. Spec 03 recreates `public/media/`.
- 02-content-model (2026-12-01): `zod` 4.6.7. Schemas and inferred types in `types/content.ts` (`XSchema` / `X`, `.strict()` objects). Content in `content/{projects,company,team,site}.ts`. `lib/content.ts` (`isTodo`) and `lib/projects.ts`, which parses all four content files at module scope, asserts unique slugs matching `ProjectSlugSchema.options`, and exports the query helpers. Every Check When Done item passes: 11 slugs in order; an invalid `sector` fails both `typecheck` (TS2322) and `tsx` (`ZodError`); `getRelatedProjects("westgate-mall")` returns hoslad, sidi-ayokas and mr-biggs; `bells-chemical-laboratory.process` matches the PDF; there is no `R.58897` in `content/`; `build`, `typecheck` and `lint` pass.
  - Verbatim check: copy was taken from `pypdf` text extraction, not retyped. A script checked that every content string is an exact substring of the extracted PDF text: 145 of 148 matched. The 3 exceptions are intentional: the MR Biggs `title` and `location` (from the spec), and Yahaya's COREN qualification, with the registration number removed.
  - Typo fixes: none. No obvious typos were found, so all copy is unchanged.
  - Assumptions (from Open Questions, still unconfirmed):
    - Wings of Shelter `location` uses the PDF value "Adeniyi Jones, Ikeja, Lagos", not the raw folder's "Akora Villa Ikeja".
    - `bells-chemical-laboratory` is PDF 07 "Bells University — Chemical Laboratory", which the raw folder calls "The Bells Science Laboratory".
  - Copy-mapping decisions:
    - Team `name` keeps the honorific from the PDF ("Arc.", "Engr."). The schema has no separate field for it.
    - Team `title` is the line under the name, without the trailing "| Prolinks Projects Limited". Abiola's "Project Architect | Construction Manager" is two roles, so it is kept whole.
    - The founder's "Professional Experience" paragraph is a single `experience` item.
    - Mariam's responsibilities are prose inside her bio, so she has no `responsibilities` list. Only Abiola has one ("Role at Prolinks").
    - Lead-in lines ("As Project Architect and CPM, his responsibilities include:", "His experience at Prolinks includes involvement in projects such as:") and section headings are not stored. They are UI labels, and the schema has no field for them.
    - `capabilities` and `sectorsServed` keep the PDF's lowercase from inside the sentences. Capitalize them in the UI if needed.
    - The team PDF uses straight apostrophes ("Sidi Ayoka's Place", "firm's") and the project PDF uses curly ones ("Sidi Ayoka’s Place"). Both are kept as written.
    - `funding` uses the spec's short values ("TETFund", "Private development"), not the PDF's "TETFund-funded".
  - Deviations:
    - Added `"type": "module"` to `package.json`. Without it, tsx loads `lib/projects.ts` as CommonJS, so the spec's check command (`import('./lib/projects.ts').then(m => m.getProjects())`) only saw `default` and `module.exports`, and `m.getProjects` was undefined. All config files are already `.ts` or `.mjs`, and `build`, `typecheck` and `lint` pass with the change.
    - Schema details the spec leaves open: `socials` is `{ label, url }[]`. `whatsapp` must be `"TODO"` or digits only, and `email` must be `"TODO"` or a valid email. `architecture-context.md` → Content Model was updated to match, adding `Company`, `TeamMember`, `Testimonial` and the nullable `year`.
    - `getProject(slug: string)` returns `Project | undefined`, because route params are plain strings. `getRelatedProjects(slug: ProjectSlug)` throws on an unknown slug.

- 03-media-pipeline-images (2026-12-01): `sharp` 0.35.6 (dev). `CuratedMediaSchema` / `GeneratedMediaSchema` in `types/content.ts`. `scripts/media/prepare.ts` (`npm run media:prepare`: 17 HEIC → JPEG via `sips` with `execFile`, 388 thumbnails at 480px in `.media-cache/thumbs/`), `content/media-curation.ts`, `scripts/media/build-images.ts` (`npm run media:images`, which runs `media:prepare` first), shared paths in `scripts/media/shared.ts`. `lib/media.ts` (`getMedia`, `getCover`, `getHeroImages`) and `components/ui/media-image.tsx`. `/` shows the 11 covers below the swatches (temporary, replaced in spec 07).
  - Check When Done: first run 142 processed, 0 failed; second run 0 processed, 142 skipped. Every slug has exactly 1 cover and `getCover("mr-biggs-akobo")` works. `public/media` is 74 MB (400 files). 46 raw sources carry GPS (for example `sidi-ayokas-place/1.jpg`); `mdls -name kMDItemLatitude` finds GPS in 0 of 400 outputs, and outputs have no EXIF or XMP chunk (`exiftool` is not installed). `/` serves 11 `<img>`, each with an inline blur `background-image`, and every file returns 200. `git status` shows nothing from `media-source/` or `.media-cache/`. `build`, `typecheck` and `lint` pass. The throttled-network look at the blur was approximated by rendering each cover next to its decoded placeholder; check once in a real browser.
  - Counts per slug (cover / hero / design / progress):
    - bells-chemical-laboratory 1 / 2 / 5 / 12
    - bells-lecture-theatre 1 / 1 / 0 / 12
    - casa-victoria 1 / 1 / 2 / 0
    - fedpoly-ede-civil-engineering-lab 1 / 1 / 5 / 0
    - hallmark-university 1 / 1 / 1 / 9
    - hoslad-office-building 1 / 1 / 0 / 0
    - mr-biggs-akobo 1 / 2 / 6 / 4
    - sidi-ayokas-place 1 / 4 / 8 / 12
    - unilorin-faculty-of-law 1 / 3 / 12 / 12
    - westgate-mall 1 / 1 / 2 / 6
    - wings-of-shelter 1 / 2 / 4 / 0
  - Weak media (owner to review):
    - `hoslad-office-building`: only 2 usable images, both mid-construction. `mak-1.jpg` (the only finished view) is a Google Street View capture with a Google watermark, so it was skipped as a capture. A photo of the finished building is needed.
    - `westgate-mall`: the finished-building photos are WhatsApp copies (cover 1080×810, hero 640×640), so they look soft at large sizes. `Westgate Area capture.png` (the best aerial) is a screen capture and was skipped. Originals are needed.
    - `hallmark-university`: 16 of 35 files are 260×220 thumbnails, which are unusable, so the 2048px `-a` copies were used instead. The finished-building shots are 960–1280px. `admin block.PNG` is a screen snip ("Rectangular Snip" watermark) and was skipped.
    - `unilorin-faculty-of-law`: every site photo is a WhatsApp copy, about 1000px wide. The cover is therefore the 2000px render `PS APPROACH.jpg`, not a photo of the completed building. Swap it if originals arrive.
    - `casa-victoria` (4 renders) and `fedpoly-ede-civil-engineering-lab` (7 renders) have no site photos.
    - `bells-lecture-theatre`: there are only 3 photos of the finished building (2 used; the third is a near-duplicate).
  - Skipped on purpose:
    - near-duplicates (`-b` copies, burst pairs, the 260px Hallmark originals)
    - people-centric shots (site meetings, group photos, the portrait series `1000007696–7701.heic`)
    - plaques with names and dates (`sidi-ayokas-place/54.PNG`, the UNILORIN commissioning plaque), because their text would put facts on the site that aren't in `content/`
    - signboards, the night shot `bells-chemical-laboratory/1000007188.jpg`, and `IMG_6885.JPG` (low resolution)
  - `-2048.webp` over 450 KB: 36 files (largest 1.3 MB, `bells-lecture-theatre/slab-reinforcement`). These are justified as follows:
    - 20 are portrait phone photos (1816×4032 or 2268×4032). Resizing by width keeps their full 4032px height, which is about 7 MP per file.
    - 16 are landscape images with dense detail at 2048px: rebar mesh, soil and gravel, foliage in renders.
    - Quality is left at the spec's 74. Browsers fetch the 2048 file only for wide, high-DPR slots, and the covers on `/` load the 640 or 1280 file.
    - Candidate fix for spec 20: cap the long edge of portrait images (for example 2048px tall), or drop the 2048 tier when height > width. The full list comes from `find public/media -name "*-2048.webp" -size +450k`.
  - Deviations and decisions:
    - No upscaling. A source narrower than a tier gets only the tiers it can fill, plus the next tier up, capped at the source width. For example, a 1032px source gets 640 and 1280, where the 1280 file is 1032px wide. 25 images have 2 tiers; `westgate-mall/street-view` (640×640) has 1. `media-image.tsx` writes each `w` descriptor as `min(w, media.width)`, so descriptors match the real pixels, and `src` falls back to the largest file when there is no 1280 file. `architecture-context.md` → Storage Model was updated.
    - `width` / `height` in the manifest are the size of the largest published file, not of the raw source (which can be 15360px wide). They exist for aspect ratio and layout.
    - The blur is made from the smallest published file, not the raw source, so a fully skipped run never decodes the full-size source. It is the same 16px WebP at quality 40.
    - Resize is by width only (`fit: "inside"`, `withoutEnlargement`). If height were also bounded, portrait images would come out narrower than their `w` descriptor.
    - The build also enforces the curation limits (1 cover, 1–4 hero, ≤12 design, ≤12 progress), checks every source exists before any work starts, and leaves the manifest unwritten if any entry fails. Unreferenced `.webp` files in `public/media/` are reported but never deleted.
    - Curation rows are `[role, file, name, alt]` tuples. `order` is each row's position within its role, so the owner reorders by moving lines.
    - Each tile in the cover grid on `/` also shows the project title, so each cover can be checked against its project.
    - `alt` text describes only what is visible. Building types come from `content/projects.ts` (moot court, library). `PS*` renders are described by the visible "Faculty of Law" sign, not as "professorial suites".

- 04-media-pipeline-video (2026-12-01): ffmpeg 9.1. `clip` added to `CuratedMediaSchema`; `scripts/media/manifest.ts` (`exists`, `sortManifest`, `readManifest`, `writeManifest`) extracted from `build-images.ts` (re-run: 0 processed, 142 skipped); `scripts/media/prepare-video.ts` (`npm run media:video-prepare`: 15 clips probed to `.media-cache/video-info.json`, 60 thumbnails); `scripts/media/build-video.ts` (`npm run media:video`, `--force`); `getVideos(slug)` in `lib/media.ts`; temporary video grid on `/`.
  - Check When Done: first run 3 encoded, 0 failed; second run 0 encoded, 3 skipped. All outputs h264, yuv420p, no audio stream, `moov` before `mdat`, only generic container tags (no GPS). Manifest has 145 entries: 142 images unchanged plus 3 videos with empty `srcset`. `git status` shows nothing from `media-source/` or `.media-cache/`. `build`, `typecheck` and `lint` pass. `/` serves 3 `<video>` elements with posters, and the mp4 and poster return 200 with the right types. Playback confirmed by the owner in a real browser: native controls work and the portrait clip is the right way up (output is 720×1280, rotation baked in).
  - Clips chosen (all at crf 28, 8 MB budget not hit):
    - `wings-of-shelter/duplex-walkthrough` from `testt.mp4`: 5.27 MB, 16.0 s, 1280×720 (3D render)
    - `sidi-ayokas-place/street-walkthrough` from `Ogundana drive walkthrough.mp4`, `clip` 8 s + 20 s (source is 4K, 29 s): 5.86 MB, 20.0 s, 1280×720. The trim starts after the opening title card, which shows an address that is not in `content/`.
    - `sidi-ayokas-place/slab-concrete-pour` from `1000006032.mp4`: 1.95 MB, 8.8 s, 720×1280 portrait; workers are small and not identifiable
    - Total 13.09 MB.
  - Skipped:
    - Every `bells-chemical-laboratory` clip: `IMG_6463` and `IMG_6466` are byte-identical (md5) to Sidi's `1000006025` and `1000006032`, and `IMG_6464` shows a "SIDI" vest. This is Sidi's site footage misfiled in the Bells folder, so it was not attributed to Bells. Bells has no video; owner to supply real Bells footage.
    - `sidi-ayokas-place/1000006521`: pillarboxed copy of the Ogundana walkthrough.
    - `1000006026` (= `IMG_6464`): worker close-up with a branded vest, so it is identifiable.
    - `IMG_6465`: workers' legs and feet close up.
    - `IMG_6463` / `1000006025`: readable vehicle branding and plates, ground-level street footage.
    - `1000006180`: pedestrian and truck traffic on a street.
    - `1000006517`, `1000006595`, `1000007019`, `1000007022`: not reviewed in detail, since the limit of 2 per slug was already met. Review them if more Sidi clips are wanted.
  - Deviations:
    - Spec says to take "the best 1–2 clips each from `sidi-ayokas-place` and `bells-chemical-laboratory`". Bells has none, for the reason above, so the total is 3 (the minimum).
    - `prepare-video.ts` reports displayed width and height (swapping for a rotation flag), so portrait clips read 1080×1920.
    - `build-video.ts` encodes to a `.tmp.mp4` first and renames it only when under budget, so a failed encode never leaves a partial file. It also enforces the 2 per slug and 3–5 total limits.
    - Added `VIDEO_INFO_PATH`, `VIDEO_THUMBS_DIR` and `VIDEO_TMP_DIR` to `scripts/media/shared.ts`.

- 05-site-chrome (2026-12-01): `lucide-react` 1.85.0 (`Phone`, `Mail`, `MapPin`, `Menu`, `X`, `ArrowRight` confirmed). `lib/contact-links.ts` (`telHref`, `mailtoHref`, `whatsappHref`, `getContactActions`), `content/navigation.ts`, `lib/nav.ts` (`isActivePath`), `components/ui/{pill-cta,whatsapp-icon,wordmark}.tsx`, `components/layout/{contact-link,nav-links,mobile-menu,site-header,site-footer,contact-bar,floating-whatsapp}.tsx`. `app/layout.tsx` now holds the skip link, header, `<main id="main">`, footer, bar and floating button; `app/page.tsx` outer `<main>` became a `<div>`.
  - Checked: production build with all contact values `TODO`: `curl -s localhost:3000 | grep -cE "tel:|mailto:|wa.me|TODO"` prints 0, no bar or floating button, one `<main>`, `aria-current="page"` on `/`, footer shows `© 2026 Prolinks Projects Limited. Est. 2001.` With temporary test values (reverted): hrefs were `tel:+2348031234567`, `mailto:info@example.com` and `https://wa.me/2348031234567?text=Hello%20Prolinks%2C…`, and the floating button rendered. `build`, `typecheck` and `lint` pass.
  - Not checked in a real browser (owner to confirm): mobile menu open/close by button, Esc and link click, focus return, scroll lock and reduced-motion; 44px targets at 375px; the footer's last line above the bar; the skip link's first-Tab focus.
  - Deviations and decisions:
    - The `X` button lives inside the dialog, not in the header. A modal `<dialog>` makes the header button inert, so the header button stays `Menu` (with `aria-expanded` and `aria-controls`) and the dialog has its own `X` close button.
    - Open transitions use Tailwind `starting:` (CSS `@starting-style`) on the dialog and links. There is no exit animation, because `<dialog>` is `display: none` once closed.
    - `PillCta` takes `icon?: ReactNode` (default `ArrowRight`, `null` for none) and an optional `className`. It uses `next/link` only for `/` and `#` hrefs, and a plain `<a>` for `tel:` and `mailto:`. `pillCtaClasses` is exported so the disabled development pill matches.
    - `ContactLink` has `variant="pill"`, `tone="ink"` and `showDisplay`. The WhatsApp link opens in a new tab.
    - `<main>` has `tabIndex={-1}` so the skip link moves focus into it.
    - The body gets `pb-16 md:pb-0` as specced. `env(safe-area-inset-bottom)` only has a value if the viewport sets `viewport-fit=cover`, which is not set, so no extra padding is needed yet.
    - The mobile menu's `aria-current` link and the header's `NavLinks` both render, so the HTML has two `aria-current="page"` attributes. The header copy is `display: none` below `md`.

- 06-motion-foundation (2026-12-01): `motion` 14.14.0, `lenis` 1.3.30. `components/motion/{constants,features,motion-provider,smooth-scroll,reveal,image-reveal,parallax,counter,use-prefers-reduced-motion}`. `MotionProvider` wraps the layout's body contents; `data-lenis-prevent` on the mobile menu dialog; reduced-motion and `<noscript>` CSS for `[data-reveal]`; temporary demo on `/`; `ui-context.md` and `architecture-context.md` updated (`variant="mask"`, `Parallax`, `MotionProvider`).
  - Checked: `build`, `typecheck` and `lint` pass. Production HTML for `/` has 9 `data-reveal`, the "Reveal demo" heading text, the final counter value (`2001`, in the `sr-only` span) and the `<noscript>` style. Only allowed hook and function imports from `motion/react`; no `motion.*` and no `framer-motion` imports.
  - Not checked in a real browser (owner to confirm): the animations themselves (mask, fade-up once, image reveal, parallax drift, count-up), reduced-motion emulation (no `lenis` class, no movement), `lenis` class and smooth wheel scroll with motion allowed, skip link focus, mobile menu scrolling, and hydration warnings in the console.
  - Deviations and decisions:
    - Motion's `useReducedMotion()` returns the real preference on the first client render, so using it to choose the markup would cause hydration mismatches. `Parallax` and `Counter` (which change markup or behavior) use `usePrefersReducedMotion` instead, a `useSyncExternalStore` hook whose server snapshot is `false`. `SmoothScroll` uses `useReducedMotion()` as specced (so Lenis never starts), and `Reveal` and `ImageReveal` use it only to zero the transition, since their markup is identical either way.
    - `Parallax` inner layer is `absolute inset-x-0 -top-[8%] h-[116%]`, and its percent translate is `distance * 100 / 116`. A percent `y` is relative to the layer's own height, so the spec's literal ±8% would have moved it 9.28% of the wrapper and exposed a gap above 8% of spare height.
    - `Counter` state starts at the final value and resets to 0 when the count-up begins, so the server HTML shows the real number.
    - `Reveal variant="mask"` sets `aria-label` on the heading and `aria-hidden` on the word spans, so screen readers read the string once.

- 07-home-shell (2026-12-01): `components/home/{sections.ts,section-placeholder.tsx}`; `components/ui/{section-heading,arrow-button,arrow-button-action,arrow-button-parts,dot-grid,text-link}.tsx`; `app/page.tsx` now maps `homeSections` to `SectionPlaceholder`; the old preview moved to `app/dev/page.tsx` (calls `notFound()` in production) with a new "UI patterns" block and `app/dev/action-demo.tsx`; `ui-context.md` and `architecture-context.md` updated.
  - Checked: production build and `npm start` (port 3100): `/` has the 10 `<section id>` elements in order, no placeholder text and no `TODO`; `/dev` returns 404. `typecheck`, `lint` and `build` pass; the hex grep finds nothing. `arrow-button.tsx` has no `"use client"`.
  - Not checked in a real browser (owner to confirm): the dashed placeholders and anchors in dev (`/#current-work` clears the header), and the `/dev` UI patterns block (hover nudges, focus rings, reduced motion).
  - Known: `/` has no `<h1>` until spec 08 adds it with the hero.
  - Deviation: added `arrow-button-parts.tsx` (shared classes and icon). The link and button forms both need them, and a constant exported from the `"use client"` file would be unusable on the server.

- 08-home-hero (2026-12-02): `embla-carousel-react` 8.6.0 (no plugins). `content/home.ts` (`homeContent.heroImage`), `getMediaByName` in `lib/media.ts`, `components/ui/carousel.tsx` (client, reusable by spec 14), `components/home/{featured-slide,hero}.tsx`. `app/page.tsx` renders `implemented[section.id] ?? <SectionPlaceholder>` with `hero: <Hero />`.
  - Checked: `typecheck`, `lint` and `build` pass; the hex grep finds nothing. Production HTML for `/`: 1 `<h1>`, with the company tagline; exactly 1 `<img>` with `fetchPriority="high"` (the hero), no `loading="lazy"` on it; slides labelled "1 of 5" to "5 of 5"; 5 distinct `/work/<slug>` links; the other nine placeholders follow the hero.
  - Hero image: `sidi-ayokas-place/street-corner-view`, a portrait image (2048×2731 largest file; 640/1280/2048 tiers). Owner can swap the one line in `content/home.ts`.
  - Not checked in a real browser (owner to confirm): parallax drift and reduced-motion, slider swipe, wrap-around, dots and ArrowLeft/Right, 375px order and no horizontal scroll, Lighthouse CLS 0, and the page with JavaScript disabled. `getMediaByName("sidi-ayokas-place", "nope")` throws by construction but was not run.
  - Revision (2026-12-02, owner feedback to match `home-1.png`):
    - Hero image is now a transparent cut-out: `sidi-ayokas-place/hero-cutout` (2048×2079; 640/1280/2048 WebP with alpha). The background was removed from `1000007681.heic` with macOS Vision (`VNGenerateForegroundInstanceMaskRequest`), trimmed, and saved as `media-source/sidi-ayokas-place/hero-cutout.png` (gitignored; the committed WebP in `public/media/` is the output). Edge quality at the bottom (fence, umbrella) is rough; owner to review, or supply a cleaner cut-out.
    - Added a curation row for it and raised the `hero` limit in `scripts/media/build-images.ts` from 1–4 to 1–5. Spec 14 should skip `hero-cutout` in project hero galleries.
    - `MediaImage` got a `transparent` prop that skips the blur background, which would show through the transparent areas.
    - Carousel: slides are shorter (`aspect-[16/10] md:aspect-[2/1]`); the prev/next buttons are plain white `ChevronLeft`/`ChevronRight` icons with no yellow background (44px tap area kept); the decorative yellow arrow on each slide is replaced by a small inline `ArrowRight`.
    - Hero background mark (owner request, like the large "C" in `home-1.png`): a decorative `aria-hidden` "P" in `components/home/hero.tsx`, `font-display font-extrabold text-surface`, 24rem (38rem from `md`), centered behind the image and text. It is a solid glyph, not an outlined ring like the template's C. Owner to confirm size and position in a real browser.
  - Notes: the `/work/<slug>` links 404 until specs 13–14. `getFeaturedProjects()` must return 5 projects; the "N of M" labels follow whatever it returns.

- 09-home-services-about (2026-12-02): `yearsOfExperience: 25` added to `CompanySchema` and `content/company.ts` (and `architecture-context.md`); `homeContent.aboutImage` in `content/home.ts`; `components/home/{capability-icons.ts,capabilities.tsx,about-teaser.tsx}`; `app/page.tsx` registers both sections.
  - Checked: `typecheck`, `lint` and `build` pass; hex grep and `grep -rn "25" components/home` find nothing. Production HTML for `/` has `#capabilities` and `#about` with their `aria-labelledby` ids, "25+" in the server HTML, and "Read more" linking to `/about` (404 until spec 17).
  - Icons: `PencilRuler`, `ClipboardList`, `HardHat`, `KeyRound`, `Layers` all exist in lucide-react 1.85.0; no substitutions.
  - About image: `sidi-ayokas-place/upper-slab-reinforcement` as specced (not yet viewed in a browser; owner to confirm or swap in `content/home.ts`).
  - Not checked in a real browser (owner to confirm): count-up on scroll, reduced motion, 375px order and no horizontal scroll, image reaching the right edge at 1280px, and the dot grid position.
  - Revision (2026-12-02, matched to `home-2.png` / `home-3.png`): the highlight block now follows the template. The numeral is larger than the `size-40 md:size-44` square, so the "+" spills out. The "Years experience" label sits under the square and overlaps its bottom edge. The dot grid is behind the lower-left. Capability pillars stay icon and name only, because the spec overrides the template's descriptions and "Read more" links. `typecheck`, `lint` and `build` pass; owner to check the overlap in a browser.
  - Deviation: `Reveal` (mask variant) got an optional `id` prop so `SectionHeading` can set the heading id; existing uses are unchanged. The bleed uses `lg:-mr-[max(2rem,calc((100vw-80rem)/2+2rem))]`, with `overflow-x-clip` on the section to avoid a scrollbar-width overflow.

- 10-home-sectors-current-work (2026-12-02): `sectorImages` in `content/home.ts`; `components/home/{sector-card,sectors,current-work-card,current-work}.tsx`; `app/page.tsx` registers `sectors` and `"current-work"`. Matched to `home-4.png` (centered "Projects / Current work" heading, dot grid at the top-left, floating white panel bottom-left on each card).
  - Checked: `typecheck`, `lint` and `build` pass; hex grep finds nothing. Production HTML for `/`: `#sectors` and `#current-work` present; sector links `/work?sector=residential|commercial|institutional` with counts 2, 4 and 5 (no industrial or infrastructure card); "View all" links to `/work`; one wide (`aspect-[21/9]`) Casa Victoria card with "2026 – Present" linking to `/work/casa-victoria`.
  - Temporary checks (reverted): zero ongoing projects leaves no `#current-work` in the HTML; two give two normal cards; three give a wide first card (`md:col-span-2`) plus two. A wrong `sectorImages` name (`"nope"`) fails the build with `No media named "nope" for "wings-of-shelter"`.
  - Not checked in a real browser (owner to confirm): hover lift and image scale, reduced motion, 375px stacking and no horizontal scroll, focus rings, dot grid position, and the three sector images (swap any line in `content/home.ts`).
  - Notes: the `/work` and `/work/<slug>` links 404 until specs 13–14. "View all" is a plain `li` cell (`Reveal as="li"`) after the three cards; on `lg` it aligns to the bottom of the row.

- 11-home-previous-work-stats (2026-12-02): `previousWorkImages` and `homeContent.statsImage` in `content/home.ts`; `lib/home.ts` (`getPreviousWorkTiles`, `getSiteStats`); `components/home/{previous-work,stats}.tsx`; `app/page.tsx` registers `"previous-work"` and `stats`. Matched to `home-5.png` (text left, mosaic bleeding right; photo bleeding left, four square tiles alternating grey and yellow, dot grid behind the top right).
  - Checked: `typecheck`, `lint` and `build` pass; hex grep finds nothing. Production HTML for `/`: `#previous-work` and `#stats` present; 7 tile links to `/work/<slug>` of the three completed projects, each with `aria-label` equal to the project title; four `<dt>` labels in order; sr-only values 25+, 2001, 11, 3. Temporary check (reverted): setting the first `previousWorkImages` slug to `casa-victoria` fails the build with `Only "completed" projects may appear as previous work.` The literal-figure grep finds only `spec: "11"` strings in the pre-existing `components/home/sections.ts`, which are spec numbers, not figures.
  - Mosaic images (unviewed; owner to confirm or swap): `unilorin-faculty-of-law` render-aerial, render-corner, library-render-front; `bells-chemical-laboratory` front-elevation, bench-rows; `bells-lecture-theatre` front-elevation, entrance-view. Stats photo: `westgate-mall/upper-floors` (unviewed).
  - Not checked in a real browser (owner to confirm): count-up on scroll, hover/focus captions, reduced motion, both edge bleeds at 1280px and wider, 375px (2-column mosaic, 2×2 stats, no horizontal scroll), dot grid positions.
  - Deviations: each stat tile is the `Reveal` element itself (carrying the tile classes), not a div inside a `Reveal`, so `<dl>` > `<div>` > `<dt>`/`<dd>` stays valid HTML. The "View all projects" link 404s until spec 13.

- 12-home-testimonial-client-slots-cta (2026-12-02): `tone?: "light" | "dark"` added to `components/ui/carousel.tsx` (light unchanged); `getTestimonialsToShow` and `getClientNamesToShow` in `lib/home.ts`; `components/home/{testimonials,clients,contact-cta}.tsx`; `app/page.tsx` registers `testimonials`, `clients` and `"contact-cta"`. Every home section is now implemented (Phase 2 complete). Matched to `home-6.png` (centered "Testimonials / Client reviews" heading, carousel, then a client strip).
  - Checked: `typecheck`, `lint` and `build` pass; hex grep finds nothing. Production build with all contact values `TODO`: `/` has no `#testimonials` or `#clients`, has `#contact-cta` with only a "Contact us" pill linking to `/contact`, and `grep -cE "tel:|mailto:|wa.me|TODO"` prints 0.
  - Temporary checks (reverted; flags are `false` and lists empty again): `showTestimonials: true` with an empty list fails the build with the `getTestimonialsToShow` message; with a `"TODO"` role it fails naming `site.testimonials[0].role`; with 2 testimonials and 3 client names the HTML has 2 more carousel slides and dots (7 in total with the hero's 5) and `#clients`.
  - Not checked in a real browser (owner to confirm): dark controls look and arrow keys on the testimonial carousel; the 1-testimonial no-controls case; development disabled pills with the `TODO` tooltip; Call/WhatsApp/Email pills with test values; reduced motion; 375px wrap and no horizontal scroll; the hero carousel's unchanged look; the clients-empty-list build failure (same code path as testimonials, not run).
  - Notes: `showClientLogos` shows **names only, as a text strip**. No logo files exist and no logo handling was built. The `/contact` link 404s until spec 18. The pills on the ink card use `focus-visible:outline-brand!` to override the pill's default ink outline.

- 13-work-index (2026-12-02): `lib/work.ts` (`getWorkItems`, `parseFilters`, `filterItems`, `filtersToSearch`); `components/work/{project-card,work-filters,work-index}.tsx`; `app/work/page.tsx`. Filters live in `?sector=&status=` and are updated with `window.history.replaceState` (Next's docs confirm `useSearchParams` follows it, so no `router.replace` fallback was needed). Spec 16 reuses `ProjectCard`.
  - Checked: `typecheck`, `lint` and `build` pass; `/work` is `○` (static); hex and `motion.(li|div)` greps find nothing. Production HTML: 11 cards in the spec order (Casa Victoria, Bells Chemical Laboratory, UNILORIN, Bells Lecture Theatre, then the seven unconfirmed by number), exactly one `<h1>`, one Ongoing and three Completed badges, none on unconfirmed projects. Helper check with `tsx`: `sector=institutional` 5, `status=completed` 3, `status=ongoing` 1, `residential`+`completed` 0, `sector=foo` 11, `status=unconfirmed` 11 (treated as "all"); `filtersToSearch` returns `""`, `?sector=commercial`, `?sector=residential&status=completed`.
  - Not checked in a real browser (owner to confirm): chip clicks updating the URL with no reload, scroll jump or history entry; the reflow animation, no animation on first paint, and reduced motion; the empty state and "Clear filters"; the home sector cards landing on the right filter; 375px chip wrapping; dot grid position; the `/work/<slug>` card links 404 until spec 14.
  - Note: the page's visible text has no `TODO`, but the serialized props Next embeds for the client component include MR Biggs's `"TODO"` fields, because `WorkItem` carries the whole `Project` as specced. Trim to the card's fields if that matters (spec 20).
  - Note: the dot grid is `-z-10` inside the page container; the template's centered heading was not used because the spec leaves heading alignment at the `SectionHeading` default (left).

- 14-project-detail-hero-case-study (2026-12-02): `lib/project-media.ts` (`getHeroSlides`, `getCaseStudyImage`); `variant?: "overlay" | "brand"` on `components/ui/carousel.tsx`; `components/work/{project-hero,case-study}.tsx`; `app/work/[slug]/page.tsx` (`dynamicParams = false`, `generateStaticParams`, `params` awaited). Matched to `workpage/work-1.png` (slider bleeding left, yellow round buttons bottom right, back link, title, meta, dot grid, then case study with a sticky image).
  - Checked: `typecheck`, `lint` and `build` pass; build lists `/work/[slug]` as SSG with 11 paths; `/work/nope` returns 404; the hex grep finds nothing. Production HTML: every page checked has one `<h1>`; `sidi-ayokas-place` has 5 slides and no `hero-cutout`; exactly one `<img>` has `fetchpriority="high"`; no `TODO` text on `mr-biggs-akobo` (no case study, no chips, no subtitle) or any page checked; `wings-of-shelter` has four `<h3>` blocks; meta shows "2026 – Present" (Casa Victoria), "Completed 2024" (Bells Chemical Laboratory), "TETFund" (FedPoly), "Private development" (Hallmark). `/work` has 11 project links and `/` has 6.
  - Not checked in a real browser (owner to confirm): brand buttons switching, wrap-around, keyboard and swipe; the left bleed and no horizontal scroll at 375px; the sticky case-study image; reduced motion; the home hero carousel looking unchanged; and how the weak media looks (below). Case-study text equality with `content/projects.ts` was not diffed by script (copy is rendered as stored).
  - Weak media in the slider (to be reviewed by eye; owner to supply originals): `hallmark-university` (hero 1024px) and `westgate-mall` (hero 640px) will look soft in the large slider.
  - Deviations and decisions:
    - Carousel controls now also stay hidden with a single slide, for both variants (the spec requires it for `brand`). The `brand` buttons use a 2px `outline-brand` ring with a 2px offset, because the spec's `-4px` inset offset would draw a yellow ring on a yellow button.
    - `Reveal` has no `id` conflict: the `<h1 id="project-title">` uses the `id` prop added in spec 09.
    - The dot grid is hidden below `md` (the spec does not say; it sits behind the text and would crowd the stacked layout).

- 15-project-gallery-lightbox (2026-12-02): `getGalleryImages` and `getProgressImages` in `lib/project-media.ts`; `startIndex` and `indicator?: "dots" | "count"` on `Carousel`; `components/work/{lightbox,gallery,project-gallery}.tsx`; `app/work/[slug]/page.tsx` renders `ProjectGallery` after `CaseStudy`. `ui-context.md` and `roadmap.md` now say the lightbox opens with a fade and scale, not a `layoutId` zoom.
  - Fix after spec 14 (2026-12-02): `case-study.tsx` applied its 12-column grid even with no image, so `hoslad-office-building` (no design or progress images) got a one-column-wide text strip. The grid now applies only when there is an image.
  - Checked: `typecheck`, `lint` and `build` pass; hex and `layoutId` greps find nothing. Production HTML tile counts (gallery / construction) match the spec for all 11 projects; `hoslad-office-building` has neither section.
  - Not checked in a real browser (owner to confirm): opening at the clicked photo, next/previous, ArrowLeft/Right and swipe with wrap-around, the "N / M" counter and caption; Esc, close button and backdrop click, with focus returning to the tile; Tab staying inside the dialog; page scroll lock and wheel; tall progress photos shown uncropped; no lightbox image requests while closed (by construction the carousel is not mounted until the dialog's `toggle` event); reduced motion; 375px layout.
  - Deviations and decisions:
    - The column span sits on the `Reveal` wrapper (the grid item), not on the button, because the `Reveal` wrapper is the grid child. The button fills it.
    - The close button has focus on open (outside the carousel), so the dialog forwards ArrowLeft/Right to the carousel's own buttons when the carousel has not already handled the key.
    - The carousel mounts on the dialog's `toggle` event rather than in an effect, because the lint rule `react-hooks/set-state-in-effect` rejects setting state in the effect.
    - One comment in `components/motion/features.ts` mentioned `layoutId` for spec 15. It was reworded so the `layoutId` grep passes. No code changed.

- 16-project-video-related (2026-12-02): `components/ui/contact-band.tsx` (`ContactBand`, moved from the home CTA; `ContactCta` is now `<ContactBand id="contact-cta" />`); `components/work/{video-player,project-videos,related-work}.tsx`; `app/work/[slug]/page.tsx` renders `ProjectVideos`, `RelatedWork` and `<ContactBand id="project-contact" />` after the gallery. **Phase 3 (Work) is complete.**
  - Checked: `typecheck`, `lint` and `build` pass; hex grep finds nothing. The home page's `#contact-cta` section HTML is identical to before the change (line-by-line diff), with one `#contact-cta`. Production HTML: `wings-of-shelter` has heading "Video" and `sidi-ayokas-place` "Videos"; the other pages checked have none; no `<video>` element on any page checked; every page checked has one `#project-contact`, no duplicate ids, and 0 matches for `tel:|mailto:|wa.me|TODO` (including `mr-biggs-akobo`). Related work: `casa-victoria` gives wings-of-shelter, fedpoly, hallmark; `sidi-ayokas-place` gives hoslad, westgate-mall, mr-biggs-akobo. `/work/nope` returns 404.
  - Not checked in a real browser (owner to confirm): no `.mp4` request before the click and the request after it; play by click, Enter and Space, muted with native controls and focus on the video; the portrait clip centered at 375px; heading-before-cards order; no horizontal scroll; reduced motion; the CTA band's look on a project page.
  - Notes:
    - The mp4 path appears once or twice in the page HTML, inside the serialized props Next embeds for the `VideoPlayer` client component. It is text, not a `<video>` or a preload, so nothing is requested.
    - Related work includes `mr-biggs-akobo` (as specced): its card shows only title, location and sector. This answers the earlier note about `getRelatedProjects` returning it.
    - The spec's "Videos" check for `sidi-ayokas-place` is by HTML only: two items, one landscape and one portrait.

- 17-about-page (2026-12-02): `content/about.ts` (`aboutPageContent.bannerImage`), `lib/team.ts` (`getInitials`), `components/about/{about-intro,what-we-do,approach,team-card,team-section}.tsx`, `app/about/page.tsx` (ends with `<ContactBand id="about-contact" />`, which already existed from spec 16, so no extraction was needed).
  - Checked: `typecheck`, `lint` and `build` pass; `/about` is `○` (static); hex grep finds nothing. `getInitials` with `tsx`: `AS`, `AA`, `MA`, `YA` (a single-word name gives one letter). Production HTML: one `<h1>`; sections in order about, what-we-do, approach, team, about-contact; four `<details>` and four monograms in founder, Abiola, Mariam, Yahaya order; five sector chips; `grep -c "R.58897"` prints 0; 0 matches for `TODO` and for `tel:|mailto:|wa.me`; one `id="about-contact"`. The banner is the only high-priority image (the `<img>` plus React's hoisted preload `<link>` for the same file).
  - Banner image: `bells-chemical-laboratory/brick-cladding` (unviewed choice, as specced). Owner can swap the line in `content/about.ts`.
  - Not checked in a real browser (owner to confirm): the banner crop and parallax, `<details>` open/close with mouse, Enter and Space and the chevron rotation, header "About" active state, 375px stacking and no horizontal scroll, reduced motion, dot grid position.
  - Notes: the "Capabilities" and "Sectors" labels are `<h3>` under the "What we do" `<h2>`, and the card section labels are `<h4>` under each name `<h3>`. Cards use `items-start` so an opened card doesn't stretch its neighbour. Headshots, when they exist, replace the monogram (see Human Inputs Needed).

- 18-contact-page (2026-12-02): `directionsHref` in `lib/contact-links.ts`; `ActionIcon` exported from `components/layout/contact-link.tsx`; `external?: boolean` added to `TextLink` (adds `target="_blank" rel="noopener noreferrer"` on non-internal hrefs); `components/contact/{contact-card,office-card,unset-notice}.tsx`; `app/contact/page.tsx`. **Phase 4 (About and Contact) is complete.**
  - Checked: `typecheck`, `lint` and `build` pass; `/contact` is `○` (static); hex grep finds nothing. Production build with all values `TODO`: one `<h1>`, the "Contact details are not available yet." box and "View our work", and `grep -cE "tel:|mailto:|wa.me|google.com/maps|TODO"` prints 0. Temporary test values (phone, email, address; reverted, `content/site.ts` is back to all `TODO`): `tel:+2348031234567`, `mailto:info@example.com`, a maps link with a URL-encoded `query` (newline as `%0A`), and two columns (`md:grid-cols-2`) for two actions.
  - Not checked in a real browser (owner to confirm): the development view with all `TODO` (three disabled cards with tooltips and the notice), the WhatsApp card with a test number, card hover and focus, 375px stacking and no horizontal scroll, reduced motion, dot grid position, and the header "Contact" active state.
  - **Owner must know before deploying:** all four contact values are still `TODO`, so a production build of `/contact` shows only the "not available yet" box and the "View our work" link. Set `phone`, `whatsapp`, `email` and `address` in `content/site.ts` first.
  - Notes: the card icon is enlarged to `size-6` with a `[&_svg]:size-6` wrapper, since `ActionIcon` has a fixed `size-5` and must not change. The dot grid is hidden below `md`.

- 19-page-transitions-polish (2026-12-02): React `<ViewTransition>` only (no library, no `next.config.ts` flag). CSS in `app/globals.css` (header anchor, `pointer-events: none`, `nav-forward` / `nav-back` / `page-fade` / `morph`, reduced-motion zeroing); `components/motion/page-transition.tsx` wraps `app/page.tsx`, `work/page.tsx`, `work/[slug]/page.tsx`, `about/page.tsx`, `contact/page.tsx` (not the layout); `transitionTypes` on the project card, featured slide, current-work card, previous-work tiles (`nav-forward`) and the hero "Back" link (`nav-back`); shared-element morph between `ProjectCard` image and the first hero slide (`project-image-<slug>`); `components/layout/header-shell.tsx` (client, `useSyncExternalStore`, border and shadow past 8px, `viewTransitionName: "site-header"`); hover and press refinements in `nav-links`, `site-footer`, `pill-cta`.
  - Checked: `typecheck`, `lint` and `build` pass; hex and `AnimatePresence` greps find nothing; the only named transition elements are the header, the card image and the hero cover.
  - **Kept:** directional slides, anchored header, card-to-hero morph, `page-fade`, scrolled header, hover and press refinements. **Dropped:** nothing.
  - No type augmentation was needed: `@types/react` already exports `ViewTransition`, and `Link` types `transitionTypes`.
  - Not checked in a real browser (owner to confirm; I could not run Chrome here): the slide and morph in a production build; no duplicate-name console warnings on `/`, `/work`, `/work/sidi-ayokas-place`; border and shadow past 8px with no layout shift; clicks and the mobile menu during a transition; Lenis scroll reset after navigation (if it jumps, add `useLenis` plus `usePathname` to call `lenis.scrollTo(0, { immediate: true })`); reduced motion; Lighthouse LCP before and after on `/`, `/work` and a project page (numbers to record for spec 20). If the morph flickers or clips, use the fallback: remove step 5 and record why.
  - Notes: the hero's first slide is wrapped only when it is index 0, inside the carousel's children, so the carousel's markup is otherwise unchanged. The new `nav-links` hover bar is a second span next to the active one, and is reset under `motion-reduce:`. Wrapped page bodies in `work/page.tsx` and `contact/page.tsx` are not re-indented.

- 20-performance-a11y-pass (2026-12-02): `node-html-parser` (dev). `scripts/audit/html.ts` (`npm run audit`); `.lighthouse/` in `.gitignore`; Tailwind scanning scoped in `app/globals.css`; portrait tier cap in `scripts/media/build-images.ts`; `ProjectCardData` in `lib/work.ts`; `app/not-found.tsx` rewritten to the spec; docs updated (`code-standards.md` Styling and Scripts, `architecture-context.md` System Boundaries).
  - **Audit script:** reads `.next/server/app/` for `/`, `/work`, the 11 project pages, `/about` and `/contact` (15 pages). First run found 5 real failures, all fixed: `/work` jumped h1 to h3 (cards are now `h2` on `/work` via `ProjectCard headingAs="h2"`; related work keeps `h3`); `/work` embedded `TODO` in its props (step 5); the three video poster `<img>` had no `width`/`height` (now set from the manifest). It now passes on all 15 pages.
  - **Tailwind scope (step 3):** built CSS 52,205 B → 49,899 B (gzip 9,677 → 9,292 B). `bg-yellow-400` and `text-gray-600` are gone. A script checked all 428 class names in the built HTML against the CSS: only Lucide's own marker classes (`lucide-*`) have no rule, which is expected.
  - **Portrait tier (step 4):** portrait sources (`height > width`) stop at 1280. 32 `-2048.webp` files were reported as unreferenced and deleted (all 32 were `-2048`). Re-run: no orphans. `-2048.webp` over 450 KB: 36 → 16. `public/media`: 89 MB → 71 MB (image output 55.9 MB). No portrait entry has a 2048 file, and no manifest entry's `width` differs from its largest file, so `MediaImage` `w` descriptors are still real. Side effect: `sidi-ayokas-place/hero-cutout` (2048×2079, so technically portrait) lost its 2048 file; the hero slot is under 700 CSS px, so this has no visible effect.
  - **Client props (step 5):** `getWorkItems()` returns only `slug, title, location, sector, status, year`. `curl -s localhost:3100/work | grep -c TODO` is 0.
  - **Loading (step 6):** checked in headless Chrome at 375px with a full scroll: 0 `.mp4` requests on `/work/sidi-ayokas-place`, `/work/wings-of-shelter` and `/work`, and no `<img>` mounted inside the lightbox `<dialog>` while closed. Fix: `/work` had no eager image, so its LCP image (first card) was `loading="lazy"`; the first card is now `priority`. The audit passes the one-eager-image rule on every page.
  - **404 (step 9):** `/work/nope` and `/nope` both return HTTP 404 with the page.
  - **JS/CSS size (warning only):** CSS is 9.1 KB gzipped on every page (target 40). JS is over the 200 KB target everywhere: `/contact` 201.9 (the framework floor: React DOM 71.8 KB, Next client 46.4 KB, a 39.5 KB shared chunk), `/about` 207.1, project pages 212.2, `/` 236.1 (carousel), `/work` 264.1 (motion `layout` and `AnimatePresence` for the filter reflow). No unused imports (lint is clean) and every `lucide-react` import is a named import. No cheap win found, so no change; see Open Questions.
  - **Lighthouse (step 2):** Chrome is available here. Mobile emulation, `npm start` on a local port, the owner's real contact values. **The "before" run was not taken before the fixes** (the fixes were made first), so the first run below is "after the first batch of fixes, before the `/work` priority image and `sizes` fix" and the second is final.

    | Page | Run | Perf / A11y / BP / SEO | LCP | CLS | TBT |
    | --- | --- | --- | --- | --- | --- |
    | `/` | first | 75 / 100 / 96 / 82 | 6.1 s | 0 | 190 ms |
    | `/` | final | 83 / 100 / 96 / 82 | 4.8 s | 0 | 10 ms |
    | `/work` | first | 76 / 100 / 96 / 91 | 7.9 s | 0 | 10 ms |
    | `/work` | final | 84 / 100 / 96 / 91 | 4.5 s | 0 | 20 ms |
    | `/work/sidi-ayokas-place` | first | 81 / 100 / 96 / 91 | 5.3 s | 0 | 0 ms |
    | `/work/sidi-ayokas-place` | final | 81 / 100 / 96 / 91 | 5.3 s | 0 | 0 ms |
    | `/about` | first | 83 / 100 / 96 / 91 | 4.7 s | 0 | 30 ms |
    | `/about` | final | 83 / 100 / 96 / 91 | 4.7 s | 0 | 10 ms |
    | `/contact` | first | 87 / 100 / 96 / 90 | 4.1 s | 0 | 10 ms |
    | `/contact` | final | 87 / 100 / 96 / 90 | 4.1 s | 0 | 0 ms |

    - **Target not met:** Performance is 81–87 (target 90 on `/`, `/work` and the project page). Accessibility 100, Best Practices 96 and CLS 0 are on target everywhere. SEO is 82–91: `meta-description` is missing everywhere (spec 21), and `/` also fails "link text" for "Read more" (a copy change, see Open Questions).
    - **Why Performance is under 90:** the observed load is fast (FCP 0.8–0.9 s, LCP breakdown under 1 s in the trace). The simulated LCP (4–5 s) is the time until hydration, because `Reveal` renders server HTML with inline `opacity:0; transform:translateY(24px)` and only shows it once JavaScript runs. `/contact` has no images and its LCP is a text `<p>` inside a hidden reveal, which proves it. The fix is to make reveals visible in the server HTML or CSS-driven, which changes animation behavior (out of scope), so it is under Open Questions.
    - **Best Practices 96:** the only failure is the console error `GET /favicon.ico 404`. The favicon is a Human Input.
    - **"Properly size images" (the `image-delivery-insight` audit in this Lighthouse):** the spec target is no savings above 50 KB. Final savings: `/` 234 KB, `/work` 582 KB, project 73 KB, `/about` 50 KB, `/contact` none. These are mostly the gap between the 640 and 1280 tiers: a 375 px phone at 1.75× DPR needs about 650 px, just over the 640 file, so it takes the 1280 file. Closing it needs another tier (for example 960), which the scope limits rule out ("don't change the 640/1280/2048 scheme beyond step 4"). Recorded, not fixed.
  - **`sizes` audit (step 7):** measured in headless Chrome (rendered `<img>` width at 375, 768 and 1280, across `/`, `/work` and three project pages and `/about`; `sizes` evaluated at the same width). Overstated by more than 25% only for the related-work cards: `sizes` was 384 px at 768 where cards are 219 px, and 422 px at 1280 where they are 285 px. Fixed with a `sizes` prop on `ProjectCard`: `(min-width:1024px) 22vw, (min-width:640px) 29vw, 100vw`. Everything else is within 25%.

    | Where (file) | `sizes` | Rendered at 375 / 768 / 1280 | `sizes` at 375 / 768 / 1280 |
    | --- | --- | --- | --- |
    | `home/hero.tsx` | `(min-width:768px) 50vw, 100vw` | 375 / 384 / 640 | 375 / 384 / 640 |
    | `home/featured-slide.tsx` | `(min-width:768px) 46rem, 100vw` | 335 / 728 / 728 | 375 / 736 / 736 |
    | `home/about-teaser.tsx` | `(min-width:1024px) 33vw, 100vw` | 369 / 774 / 452 | 375 / 768 / 422 |
    | `home/sector-card.tsx` | `(min-width:1024px) 25vw, (min-width:768px) 33vw, 100vw` | 335 / 340 / 286 | 375 / 253 / 320 |
    | `home/current-work-card.tsx` | `(min-width:768px) 50vw, 100vw`, or `100vw` when wide | 335 / 704–768 / 1216–1280 (the wide Casa Victoria card, `100vw`) | 375 / 768 / 1280 |
    | `home/previous-work.tsx` | `(min-width:1024px) 40vw, 50vw` | 168–335 / 235–469 / 276–553 | 188 / 384 / 512 |
    | `home/stats.tsx` | `(min-width:1024px) 40vw, 100vw` | 369 / 774 / 527–567 | 375 / 768 / 512 |
    | `work/project-card.tsx` (index) | `(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw` | 335 / 340 / 285–389 | 375 / 384 / 422 |
    | `work/related-work.tsx` (card) | `(min-width:1024px) 22vw, (min-width:640px) 29vw, 100vw` (was the index value) | 335 / 219 / 285 | 375 / 223 / 282 |
    | `work/project-hero.tsx` | `(min-width:768px) 58vw, 100vw` | 335–375 / 404–480 / 703–779 | 375 / 445 / 742 |
    | `work/case-study.tsx` | `(min-width:1024px) 40vw, 100vw` | 369 / 774 / 527–567 | 375 / 768 / 512 |
    | `work/gallery.tsx` | `(min-width:768px) 33vw, 50vw` and `(min-width:768px) 42vw, 100vw` (two tile sizes) | 162 and 335 / 224 and 284 / 395 and 497 | 188 and 375 / 253 and 323 / 422 and 538 |
    | `about/about-intro.tsx` | `100vw` | 335–375 / 704–768 / 1216–1280 | 375 / 768 / 1280 |
    | `work/lightbox.tsx` | `100vw` | not mounted until opened | n/a |

    Rows are matched to files by their `sizes` string, and the 100vw row is shared with `about-intro.tsx`. The gallery's mosaic tiles use `MOSAIC_SIZES`, whose two values are the two gallery rows.
  - **Accessibility colors (step 8):** `text-copy-subtle` appears once, as the list-marker color in `components/about/team-card.tsx` (a bullet, not text; the item text is `text-copy`). `text-base/80` appears once, in `components/home/featured-slide.tsx` (the location line), over a gradient that is `ink/80` at the bottom and `ink/40` mid-way. White at 80% over the darkest-possible photo behind a worst-case 20% photo bleed is about 8.7:1 at the bottom edge; Lighthouse color-contrast passes (Accessibility 100) on `/`.
  - Not checked in a real browser (owner to confirm): the five key pages look unchanged (verified only by the class-rule check above and Lighthouse; no side-by-side screenshots were compared).
  - **Owner-run accessibility checklist (not done; do not tick for the owner):**
    - [ ] Skip link is the first Tab stop and moves focus into `<main>`
    - [ ] Header and mobile menu: open, close with Esc, close with the X button, focus returns to the menu button
    - [ ] Home carousel by keyboard (Tab to the controls, ArrowLeft/Right, dots)
    - [ ] Project slider by keyboard
    - [ ] Lightbox by keyboard (Enter on a tile, ArrowLeft/Right, Esc, focus returns to the tile, Tab stays inside)
    - [ ] Filter chips on `/work` announce `aria-pressed` and the result count
    - [ ] `<details>` on `/about` open and close with Enter and Space
    - [ ] Video play button (Enter and Space) on a project with video
    - [ ] One VoiceOver or NVDA run through `/`, `/work` and a project page
  - **Owner-run:** Lighthouse is reproducible with `npm run build && npm start`, then `CHROME_PATH=… npx --yes lighthouse <url> --form-factor=mobile --output=json --output-path=.lighthouse/<name>.json --chrome-flags="--headless"`.
  - Deviations and notes:
    - The 404 page is exactly the spec's: the earlier version (an extra paragraph, the dot grid, a large decorative "404" and `metadata`) was replaced, so the label is "404" (was "Error 404") and there is no page title until spec 21.
    - `ProjectCardData` lives in `lib/work.ts`; `ProjectCard` gained optional `headingAs`, `priority` and `sizes` props with the old behavior as the default.
    - `VideoPlayer`'s poster `<img>` now has `width` and `height`.
    - I added and then reverted an `aria-label` on the home "Read more" link: Lighthouse's link-text audit ignores `aria-label`, so it did not help.

- 21-seo-metadata (2026-12-02): `lib/seo.ts`, `content/seo.ts`, `lib/structured-data.ts`, `components/seo/json-ld.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/icon.svg`, `.env.example`, `npm run media:og` and per-page metadata. The temporary `metadata` in `app/layout.tsx` is replaced. Home link now reads "Read more about us". `npm run audit` checks title, description, OG/Twitter, canonical, no TODO/localhost in `<head>`, JSON-LD and `noindex` on `mr-biggs-akobo` only.
  - Checked: `build`, `typecheck`, `lint` and `audit` pass; hex grep finds nothing. 12 share JPEGs (79–181 KB), a second `media:og` run skips all. With `NEXT_PUBLIC_SITE_URL=https://example.test` and with `VERCEL_PROJECT_PRODUCTION_URL=foo.vercel.app`, canonical, `og:url`, `og:image`, the sitemap (14 URLs) and the `Sitemap:` line use that origin. With neither, the build warns, the output has no `localhost`, the sitemap is empty and there is no `Sitemap:` line.
  - **Lighthouse SEO: not re-run.** Before (spec 20): 82–91. After: pending, to be run by the owner (target 95+ on five pages; see the reproduce command above).
  - Notes:
    - `westgate-mall` (1080 wide) and `hallmark-university` (1280×720) are small sources, so their share images are slightly upscaled.
    - `app/icon.svg` is a stopgap until the owner supplies the real logo and favicon (Human Inputs).
    - Deviation: when the site URL is unknown, `pageMetadata` also omits `og:image` and `twitter:image` (not only canonical and `og:url`), because Next would otherwise resolve relative image URLs against `localhost`. The audit requires `og:image` and canonical only when a site URL is set.
    - Titles over 70 characters (warning only): `bells-lecture-theatre` (73), `unilorin-faculty-of-law` (76), `fedpoly-ede-civil-engineering-lab` (83), from the project titles plus the site template.
    - Unverified choices: `content/seo.ts` default share image (`casa-victoria/corner-view`).
    - The "unconfirmed/TODO" JSON-LD fields (phone, email, address) come from `content/site.ts` and drop out when `TODO`.
- Brand color change (2026-12-02): `--color-brand` changed from `#F7DD35` (yellow) to `#D66C17` (orange) in `app/globals.css`, `app/icon.svg` and the `ui-context.md` Brand row. Contrast with the new color: ink on brand 6.0:1 (passes AA), white on brand 3.5:1 (fails AA at body size, so keep ink text on brand), brand on white 3.5:1 (still never used as text). All components use the `bg-brand` token, so no component edits were needed. Left unchanged as history: `context/intake.md` (original inputs) and `context/feature-specs/01-project-scaffold.md`, which still list `#F7DD35`. Wording that says "yellow" in feature specs and the `carousel.tsx` doc comment is stale. Not re-run: visual check and Lighthouse.
- On-brand text color (2026-12-02): pure black on the orange brand felt harsh, so text and icons on `bg-brand` fills now use a new token `--color-on-brand: #2B1405` (warm deep brown, 5.0:1 on brand, passes AA) via `text-on-brand`. Updated `app/globals.css`, `::selection`, `pill-cta`, `arrow-button-parts` (icon too), the carousel brand buttons, wordmark, floating WhatsApp, contact-card icon circle, team-card initials, video play button, work filter chips, work-index button, project-card "Ongoing" badge, home stats brand tiles (tile text now inherits), about-teaser numeral, capabilities icons, and `app/dev/page.tsx`. Black surfaces stay as they were (contact band card, copyright bar, mobile menu), and headings stay ink. `ui-context.md` has the new row. Not re-run: visual check.

## In Progress

- 22-cms-studio (started 2026-12-10). Decision (owner, 2026-12-10): move all portfolio content and media to Sanity on the Free plan, so staff can add projects with photos and videos; videos are pre-compressed MP4s stored as Sanity files (≤ 25 MB), Mux only if raw uploads become normal. Plan: roadmap Phase 7.
  - Done: `types/content-values.ts` (plain `SECTORS`, `PROJECT_STATUSES`, `MEDIA_ROLES`; `types/content.ts` builds its Zod enums from them, values unchanged); `studio/` package (`package.json` pinned to `sanity@^7`, React `^19.3.1`, styled-components `^6.7.0`; `sanity.cli.ts`, `sanity.config.ts`, `structure.ts`, `schemaTypes/{project,media,validation,index}.ts`, `tsconfig.json`, `.env.example`); root `tsconfig.json` excludes `studio`, `eslint.config.mjs` ignores `studio/**`. Root `typecheck`, `lint` and `build` pass.
  - Owner installed `studio/` and created the Sanity project (id in `studio/.env`). Studio `typecheck` and `build` pass. Fix: Sanity 7 types slug rules with `SlugValue` (`_type: 'slug'` required), so the slug validators drop their `{ current?: string }` generic.
  - Owner deployed the Studio; `deployment.appId` (`ncz38wsvepulggty6co8lsob`) is in `sanity.cli.ts`.
  - Left for the owner: the Check When Done walk-through in the Studio, and inviting editors (on the Free plan every editor is an Administrator).
  - Correction (fixed in spec 23): the hero limit is 1–5, not 1–4 (`sidi-ayokas-place` has 5 with `hero-cutout`).
  - Sanity 7.0.0 (released 2026-12-08) needs Node ≥ 22.21 and React ≥ 19.3.1; the site pins React 19.3.0, hence the separate package. Free plan (checked on sanity.io/pricing 2026-12-10): 20 seats (Administrator and Viewer roles only), 2 public datasets, 10k documents, 100 GB assets, 100 GB bandwidth/month, 250k API / 1M CDN requests, 2 GROQ webhooks, no overage (blocked at the cap).
  - Schema decisions: images store only the `lqip` metadata (never `location` / `exif`) and no original filename; video limit is 2 per project (the video layout fits two); the slug can't change after publishing (async validation against the published document, since `readOnly` can't tell drafts of new and published documents apart); `number` gets the next free value on create and must be unique.
- 23-cms-import (built and run 2026-12-10). Into the development project `t1er9yms`; it runs again for the production project.
  - Built: hero limit fixed to 1–5 (shared `MEDIA_LIMITS` / `ALT_LENGTH` / `API_VERSION` moved to `studio/schemaTypes/constants.ts`, which has no imports, so scripts don't load the Studio); `studio/scripts/source-content.ts` (loads and checks the current content), `import-projects.ts` (`npm run import`, `--dry-run`, `--force`), `verify-import.ts` (`npm run import:verify`); `paths` `@/*` → `../*` in `studio/tsconfig.json` so `content/projects.ts` type-checks there.
  - Checked: Studio `typecheck` and `build` pass; root `typecheck` and `lint` pass. The checks alone (run with `tsx`, local files only) find 0 problems: 11 projects, 146 media entries, 149 files, 50.8 MB.
  - Run (2026-12-10): the owner ran the dry run, `npm run import` and `npm run import:verify`. Rechecked afterwards: `import:verify` passes (11 projects, 146 media entries); a second dry run lists all 11 as "skip (exists)"; an unauthenticated query to the public API CDN (`production`) returns 11 projects, 149 assets (one per file, no duplicates) and 0 drafts.
  - Left for the owner (in the Studio): all 11 listed in `number` order; each opens with no validation errors (small-image warnings expected); `sidi-ayokas-place` shows 5 hero images with `hero-cutout` marked "Home page only" and 2 videos that play. Also the spec 22 Check When Done walk-through.
  - Deviations: ids are `project-<slug>` (an id with `.` is private in Sanity). Existing assets are found by `sha1hash` before uploading, so re-runs upload nothing and report them as reused. `--force` also deletes a leftover draft of a replaced project, so the Studio shows the replaced version.
- 24-cms-site-integration, Phase A (built 2026-12-11). The site reads every published project from Sanity at build time; images, posters, videos and share images are served by `cdn.sanity.io`. Nothing was deleted.
  - **Owner decision (2026-12-11): keep the local images and the import scripts.** The content will be moved to a production Sanity account, and `public/media/`, `content/projects.ts`, the curation, the manifest, `scripts/media/` and `studio/scripts/` are the source for that import. Phase B waits until the production import is done and verified.
  - Built: `scripts/cms/{pull,schema}.ts` (`npm run cms:pull`, also `prebuild`; `tsx --env-file-if-exists=.env.local` works with tsx 4); committed snapshot `content/cms.generated.json`; `@sanity/image-url@^2.2.0` (dev only; `createImageUrlBuilder` named export); `types/content.ts` (`ProjectSlugSchema` is a kebab string, `number` has no max, new `GeneratedMediaSchema` with CDN-only URLs, any `data:image/` blur, `homeOnly`, `og`; `CmsSnapshotSchema`); `lib/projects.ts` (`assertUnique`), `lib/media.ts` (`getMediaPick`), `lib/project-media.ts` (`homeOnly`), `lib/home.ts` (skips bad tiles with a warning), `lib/seo.ts` (`og` URL); hero, about-teaser, stats, sectors and about-intro use `getMediaPick`; preconnect to `cdn.sanity.io` in `app/layout.tsx`; `scripts/video/compress.ts` (`npm run video:compress`); `SANITY_PROJECT_ID` / `SANITY_DATASET` in `.env.example` and the root `.env.local` (current project `t1er9yms`, `production`).
  - Deviations from the spec:
    - The old schema is kept as `LocalMediaSchema` / `LocalMedia` and the 11-slug enum as `OriginalProjectSlugSchema`, used by `scripts/media/`, `content/media-curation.ts` and `studio/scripts/`, so the legacy pipeline and the import keep working for the production transfer.
    - No `crossOrigin` on the preconnect: the `<img>` requests are not CORS, so a CORS preconnect would not be reused.
    - The share image uses the editor's crop and hotspot when either is set (not only the hotspot), otherwise `crop=entropy`.
    - A pick that names a video falls back to the cover too (a video has no `srcset`). The hero's `transparent` now follows `homeOnly`, so a fallback cover keeps its blur background.
    - New `lib/work-filters.ts`: the client component `work-index.tsx` imported `lib/work.ts`, which imports `lib/media` and `lib/projects`, so the whole snapshot was bundled into `/work`'s JS (it was already happening with the old manifest). The pure filter helpers and types moved out; `lib/work.ts` re-exports them. `/work` JS: 286.3 KB gzipped with the leak and the larger snapshot, 238.0 KB after (264.1 at spec 20).
  - Checks (2026-12-11), all passed:
    - Baseline: the 15 pages and the sitemap were saved from a build before any change (with `NEXT_PUBLIC_SITE_URL=https://example.com`, so share-image tags are present).
    - `npm run cms:pull`: 11 projects, 146 media entries (3 videos). The snapshot matches `content/projects.ts` (deep-equal) and the manifest (dimensions, alt, order, `srcset` tiers, `homeOnly` on `hero-cutout` only).
    - `typecheck`, `lint`, `build` (from a clean `.next`, pulling first), `audit`; Studio `typecheck`; `npm run import:verify` and an import dry run (all 11 "skip (exists)").
    - HTML parity on all 15 pages: same visible text, `alt` / `aria-label` list, `<img>` count, and per image `width`, `height`, `sizes`, `loading`, `fetchpriority` and class; head tags equal apart from image URLs; sitemap identical. No `/media/<slug>/` path in any page; every `<img>` URL, poster and `og:image` is on `cdn.sanity.io`.
    - CDN: tiers served as WebP (AVIF where accepted) at the same size as the local files or smaller (casa-victoria corner-view 640/1280/2048: 35/124/238 KB, against 34/129/335 KB local); `og` is a 1200×630 JPEG; videos are served as `video/mp4`.
    - Missing picks (scratch test): a renamed image falls back to its project's cover, and a missing project to the first project's cover, each with one warning; `getMediaByName` still throws.
    - `video:compress` on a copy of a raw portrait clip: 3.0 MB → 0.3 MB at crf 28, 720×1280 H.264 High, yuv420p, 30 fps, no audio stream, moov first, no metadata, poster 720×1280; the input is unchanged. The over-25 MB retry path was not run (it would take minutes per clip).
    - Lighthouse mobile (one run each, `next start`): `/` 84, LCP 4.4 s; `/work` 87, LCP 4.1 s; `/work/sidi-ayokas-place` 90, LCP 3.6 s; CLS 0 on all. Spec 20 final: 83 / 84 / 81, LCP 4.8 / 4.5 / 5.3 s. No `.mp4` and no local `/media/` request on load.
  - Browser check: the owner confirmed everything works (2026-12-11): home hero cut-out, a project page (slider, gallery, lightbox), `sidi-ayokas-place` videos, and the `/work` filters.
  - **Moving to the production Sanity project:** see "Production Sanity project: steps" under Next Up.
- 25-cms-audit-and-guide (built 2026-12-11). Renamed from 25-cms-publish-flow: the webhook needs the host's deploy hook, so it moved to 26. Found while writing the spec: the Sanity CDN serves an asset's original bytes (sha1 matched) for a plain URL whose `Accept` header includes the file's type, so EXIF location in an uploaded photo is public even if it is never published.
  - Built: `scripts/cms/gps.ts` (shared GPS detector), `scripts/cms/audit.ts` (`npm run cms:audit`), `scripts/cms/client.ts` (moved out of `pull.ts`; pull output unchanged), `studio/scripts/prune-assets.ts` (`npm run assets:prune`), `rejectGps` in `studio/schemaTypes/validation.ts` (on cover, hero, design, progress and poster images), editor-guide pointers in the alt text and cover descriptions, `docs/editor-guide.md`, `exifr@^7.1.3` (root dev dependency only), `.cms-audit-cache.json` in `.gitignore`. Deviations are listed at the top of the spec.
  - Checks (2026-12-11), all passed:
    - GPS detector against real files: all 46 raw JPEGs in `media-source/` that macOS reports with a location are found, and no others. 0 of the 17 HEIC and 15 raw MP4s have location (also 0 by macOS and ffprobe). 0 in the 389 files in `public/media/`.
    - GPS detector against made-up test files, each with location: JPEG, HEIC, PNG and WebP (EXIF), JPEG with XMP only, MP4 with `©xyz`, `loci`, and the Apple location key. All found; clean copies of each pass. exifr's ESM build (what the Studio bundles) gives the same result as Node.
    - `npm run cms:audit`: 0 errors, the 23 expected small-image warnings (UNILORIN 18, Hallmark 2, Westgate 2, Sidi Ayoka's 1), no alt-text or pick warnings, 149 files checked (50.8 MB downloaded). A second run downloads nothing; `--fresh` downloads again; an unknown option is refused. Exit 0. Free plan: 0.05 GB, 160 documents.
    - Error paths (a GPS result planted in the cache, and a pick and a previous-work image renamed in a copy of the snapshot, both restored): 2 GPS errors naming project, field and image with the fix, both pick warnings in `getMediaPick` / `getPreviousWorkTiles` wording, exit 1.
    - `npm run assets:prune` (dry run): 149 files, 0 unused; `--min-age-hours 0` the same; an unknown option is refused. `--delete` not run (nothing to delete).
    - Root `typecheck`, `lint`, `build`, `audit`; Studio `typecheck` and `build`. The Studio bundle includes the detector and the error message.
  - Not checked here (owner): the GPS test in a deployed Studio (spec Check When Done 1–7), whether resized CDN URLs keep EXIF, a phone MP4 with location, `assets:prune` with a draft-only upload, and the editor guide's read-through. The phone and HandBrake steps were checked against current vendor documentation (Apple, Google Pixel, Samsung, HandBrake 1.10 docs), not on devices.

## Next Up

- Production Sanity project (owner): create it, then follow the steps below. Afterwards, spec 24 Phase B.

### Production Sanity project: steps

Agreed with the owner on 2026-12-11. Copy the development project (`t1er9yms`) with Sanity's own export and import. That copies every document, image and video, including any Studio edits made since the spec 23 import. No code changes are needed: only the project id in three settings, then a fresh snapshot.

- Fallback: if the old project can't be reached, run the spec 23 import from the local files instead (`npm run import` in `studio/`). It misses later Studio edits.
- `NEW_ID` below is the new project's id (sanity.io/manage).
- Run every command in `studio/`. The CLI flags were checked against the installed Sanity CLI on 2026-12-11.

1. **Export** (signed in with the account that owns `t1er9yms`): `npx sanity dataset export production prolinks-export.tar.gz -p t1er9yms`. This writes one file with every document, image and video (about 50 MB).
2. **Sign in with the production account**, only if it is a different account: `npx sanity logout`, then `npx sanity login`.
3. **Prepare the new project:**
   - `npx sanity dataset create production --visibility public -p NEW_ID`. The dataset must be public: `cms:pull` reads it without a token. If it already exists, check it with `npx sanity dataset visibility get production -p NEW_ID`.
   - `npx sanity cors add http://localhost:3333 --credentials -p NEW_ID`, so the local Studio (`npm run dev`) can reach it.
4. **Import:** `npx sanity dataset import prolinks-export.tar.gz production -p NEW_ID`. It uploads the images and videos again and recreates the 11 projects.
5. **Point the Studio at it:**
   - `studio/.env`: set `SANITY_STUDIO_PROJECT_ID=NEW_ID`.
   - `studio/sanity.cli.ts`: delete the `appId` line (it is the old deployment).
   - Run `npm run deploy` and choose a hostname. To reuse the old hostname, first run `npx sanity undeploy -p t1er9yms`.
   - Put the new `appId` that deploy prints back into `sanity.cli.ts`.
   - Invite the editors in sanity.io/manage.
6. **Point the site at it:** in the root `.env.local`, set `SANITY_PROJECT_ID=NEW_ID`. Later, set it on the host too (spec 26).
7. **Check:**
   - In `studio/`: `npm run import:verify` (11 projects and 146 media entries match) and `npm run assets:prune` (0 unused).
   - At the root:
     - `npm run cms:pull` (11 projects, 146 media entries)
     - `npm run cms:audit` (0 errors, the same 23 warnings; the GPS cache still applies, because asset ids are content hashes)
     - `npm run build && npm start` (browser check)
   - Open the new Studio and look through it.
8. **After it passes:**
   - Update `t1er9yms` in this tracker (Environment Variables, Human Inputs) and in the snapshot commit.
   - Commit `content/cms.generated.json` and the new `appId`.
   - Keep the old project until all of step 7 passes, then delete it if wanted.
   - Then spec 24 Phase B.

Who does what: the owner runs steps 1–4 and the deploy in step 5 (they need sign-in and answer prompts). With `NEW_ID`, Claude can make the setting changes in steps 5–6, run step 7 and do step 8.
- 26-deploy: needs the hosting choice. Includes the publish webhook (moved from 25) and setting `SANITY_PROJECT_ID` / `SANITY_DATASET` on the host.

## Open Questions

- **Project status and year.** The PDF confirms only these:
  - Bells Lecture Theatre: completed in 2022
  - Bells Chemical Laboratory: completed in 2024, commissioned in 2025
  - UNILORIN Faculty of Law: completed in 2023, commissioned on 22 Oct 2024
  - Casa Victoria: ongoing, started in 2026

  Status and year are needed for Wings of Shelter, FedPoly Ede, Hallmark University, Hoslad, Sidi Ayoka's Place, Westgate Mall and MR Biggs Akobo. Until then they use `status: "unconfirmed"`.
- **Wings of Shelter location.** The PDF says "Adeniyi Jones, Ikeja, Lagos", but the raw folder says "Akora Villa Ikeja". The PDF value is used until the owner confirms.
- **Wings of Shelter status.** The PDF scope is design and approvals only. Was it built?
- **Bells laboratory.** The raw folder is named "The Bells Science Laboratory". It is assumed to be PDF 07 "Chemical Laboratory" (the team bio also mentions "COLNAS Laboratory B"). Confirm.
- **MR Biggs Akobo.** Which state, and what are the role, client and description? The only source is the folder name.

- **Slow simulated LCP (spec 20).** Performance is 84–90 on the key pages since spec 24 (81–87 at spec 20; target 90) because `Reveal` renders hidden (`opacity:0`) in the server HTML until hydration. Options: make the hidden start state CSS-only so it paints before JS (and keep the animation), or render above-the-fold reveals visible. Both change animation behavior, so this needs an owner decision.
- **JS over 200 KB gzipped (spec 20).** Every page is 202–238 KB (`/work` was 264 KB until spec 24 moved its filter helpers out of `lib/work.ts`, which had been bundling the content data). The floor is the framework (`/contact` 201.9 KB). `/work` adds about 52 KB for Motion `layout` and `AnimatePresence` in the filter reflow; `/` adds about 34 KB (the carousel). Reducing it needs a bigger change (for example a CSS-only filter transition).
- ~~Home "Read more" link text (spec 20)~~ changed to "Read more about us" in spec 21.
- **Missing 640→1280 tier (spec 20).** "Properly size images" reports savings above 50 KB on `/`, `/work` and the project page because phones at about 1.75× DPR need about 650 px, just over the 640 file. A 960 tier would fix it, but the scope limits rule it out here.

## Human Inputs Needed

- ~~Phone and WhatsApp~~ set (2026-12-02)
- WhatsApp number in international format, for example `234…` (`whatsapp`)
- ~~Contact email and office address~~ set (2026-12-02)
- Social profile URLs, if any (`socials`)
- Logo files (SVG preferred) and favicon
- Team headshots for the 4 profiles
- MR Biggs Akobo copy
- Project status and year (see Open Questions)
- Real testimonials (name, role, quote, permission) before `flags.showTestimonials` is turned on
- Client-logo files and permission to use them before `flags.showClientLogos` is turned on
- Production domain (set `NEXT_PUBLIC_SITE_URL`)
- Real logo and favicon (`app/icon.svg` is a temporary orange "P")
- ~~Sanity account and development project~~ done (2026-12-10, project `t1er9yms`, Studio deployed)
- Production Sanity account and project (then re-run the import; see 24 in In Progress)
- Redeploy the Studio (`npm run deploy` in `studio/`) so editors get the spec 25 GPS check; it isn't live until then
- Editors to invite in the Studio, and the Studio address and help contacts for `docs/editor-guide.md` (its TODOs; spec 25)
- Upload the footer cut-out (2026-12-11): in the Studio, open Westgate Mall → Hero images, add `media-source/westgate-mall/footer-cutout.png`, name it `footer-cutout`, turn on "Home page only", write an alt text, publish. Then `npm run cms:pull`. Until then the build warns `Footer pick westgate-mall/footer-cutout not found: not shown` and the footer has no image. Check its edges (made with macOS Vision; small rough bits along the scaffolding).
- Hosting choice for spec 26 (Vercel Hobby is non-commercial; Vercel Pro or a free host that allows commercial use)

## Environment Variables

| Name | Where needed | Set? |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | local + Vercel (used for metadata, sitemap and OG; spec 21). Unset falls back to `VERCEL_PROJECT_PRODUCTION_URL` (Vercel sets it), then `http://localhost:3000` outside production. With none of these, a production build omits canonical, `og:url`, `og:image`, sitemap entries and the robots `Sitemap:` line, and warns. See `.env.example`. | no |
| `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` | `studio/.env` (spec 22). Public values, written into the Studio bundle. See `studio/.env.example`. | yes (development project `t1er9yms`) |
| `SANITY_PROJECT_ID`, `SANITY_DATASET` | root `.env.local` and the host's build env (spec 24). Read only by `npm run cms:pull`. Public values, no token. See `.env.example`. | local yes (`t1er9yms`); host no |

## Architecture Decisions

- The repo is separate from first-generator. Raw media lives in the gitignored `media-source/<slug>/`. The legacy generated media is still committed in `public/media/<slug>/` (no longer used by the site; removed in spec 24 Phase B).
- The site is static only: no DB, auth, API routes or contact form.
- Images are rendered with a plain `<img srcset>` in `media-image.tsx` at 640, 1280 and 2048. Since spec 24 the URLs point at the Sanity image CDN (`fit=max`, `auto=format`, `q=74`); before that they were pre-generated WebP in `public/media/`. `next/image` optimization is not used, which keeps hosting cost-free and predictable.
- Content comes from Sanity through a build-time snapshot (spec 24), so the site stays fully static with no token and no runtime fetching. A publish needs a rebuild (spec 26 wires the webhook).
- Uploads are treated as public from the moment they are uploaded: the Sanity CDN serves originals byte-for-byte (verified 2026-12-11). So GPS is caught three ways (spec 25): the Studio blocks publishing a photo or poster with GPS, `npm run cms:audit` checks every file (videos too) before a deploy, and `npm run assets:prune` deletes replaced files. One detector (`scripts/cms/gps.ts`) serves the Studio and the audit.
- Testimonials and client logos are built but hidden behind `flags.showTestimonials` and `flags.showClientLogos` (both `false`).
- Design templates are a third-party concept and are used for layout and style only.

## Session Notes

- The method and spec log are in `../first-generator/projects/prolinks-spec-log.md`.
- Git (2026-12-11): initial commit (`1467094`) pushed to the public GitHub repo `cannabhu/prolinks`, branch `main`. Since then: `d58deb9` (spec 25 written, tracker), `969fc31` (spec 25 built). Commits are made only when the owner asks; each is pushed to `origin/main`. By the owner's decision, `context/source/` (the PDFs hold a COREN registration number) and `context/design-templates/` (third-party) are gitignored: they exist only on the owner's machine, so a fresh clone can't run the "read the source material" steps in AGENTS.md.
- Tailwind v4 auto-detects class names in every non-gitignored file, including `context/*.md`, so the example classes in `ui-context.md` (`bg-yellow-400`, `text-gray-600`) end up in the CSS bundle. Fixed in spec 20: `app/globals.css` uses `@import "tailwindcss" source(none);` with `@source` for the app folders.
- `getRelatedProjects` follows spec 02 exactly, so it can return `mr-biggs-akobo`, whose copy is all `TODO` (for example, it appears in Westgate Mall's related list). Spec 16 decided: related cards include it and show title, location and sector only.
- `.cms-audit-cache.json` (gitignored) holds the audit's GPS result per asset id. It is local: a fresh clone downloads every file once on its first `npm run cms:audit` (about 51 MB today). Delete it, or pass `-- --fresh`, to check everything again.
- ffmpeg 9.1 (Homebrew, installed by the owner) provides ffprobe and libx264. sharp's prebuilt binaries can't decode HEIC, so spec 03 converts HEIC with macOS `sips` first.
- Media sources that need originals or replacements are listed under 03 → Weak media. Add them to Human Inputs if the owner agrees.
- Mobile fixes (2026-12-11): the home hero carousel no longer has a negative top margin below `md` (`-mt-16` overlapped the "View our work" pill on phones; `md:-mt-40` is unchanged). From `md` up, the hero text column has `md:pb-48` instead of `md:py-0`, so the carousel's 160px overlap can't reach the CTA on tablets (iPad Mini 768, iPad Pro 1032) or short desktop viewports; checked with screenshots at 768×1024, 1032×1376 and 1440×800. The footer "Contact us now" pill is `whitespace-nowrap`, because its absolutely positioned `left-1/2` wrapper only had half the footer's width and wrapped "now" onto a second line.
- Stats tiles restyled to match `home-5.png` (2026-12-11): each stat is a `4/3` slot holding a square (`::before`, 75% wide) with gaps between slots; number and label are `text-ink`, start at 15% and overflow the square onto white. Labels reserve two lines (`min-h-[2lh]`) so numbers line up. Figures unchanged (spec 11's computed stats, not the template's filler). `ui-context.md` updated to match.
- Footer image (2026-12-11, `home-7.png`): from `xl` a transparent cut-out stands at the footer's right edge, on the page bottom, rising above the grey band, in place of the template's crane (never used, per `ui-context.md`). Source: westgate-mall `frame-complete` (`IMG_20151026_160426.jpg`), cut out with macOS Vision (`VNGenerateForegroundInstanceMaskRequest`), resized to 1308×1600, saved as `media-source/westgate-mall/footer-cutout.png` (gitignored). It is on the right because the photo is cut straight on that side; it is not mirrored, which would misrepresent the building. Pick in `content/footer.ts`, resolved by the new `findMediaPick` (no cover fallback). From `xl` the columns are `1fr auto auto` with right padding that clears the image. Below `xl` nothing changes (at 1024 the brand column was squeezed to one word per line). Checked with a temporary local stand-in at 1024, 1280 and 1440, and on `/contact`; the stand-in is removed. Not live until the owner uploads it (Human Inputs). Once uploaded, Sanity has 147 media entries: the production checks' "146" (`import:verify`, `cms:pull`) become 147, and `import:verify` will fail with `westgate-mall heroImages: 2 item(s) in Sanity, 1 in the manifest`, which is expected (the cut-out was added in the Studio, not through the legacy manifest).
