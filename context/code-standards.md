# Code Standards

## General

- Keep modules small and single-purpose. One component per file, with the file named after what it shows (`project-card.tsx`, not `card2.tsx`).
- Fix root causes. Do not layer workarounds.
- Respect the system boundaries and invariants in `architecture-context.md`.

## TypeScript

- `strict: true`. No `any`. Use the types inferred from `types/content.ts`.
- Validate all content with the Zod schemas in `types/content.ts` at build time (in `lib/projects.ts` / `lib/media.ts` module scope). A schema failure must fail `npm run build`.
- Use the path alias `@/*` for imports from the project root.

## Next.js

- App Router, fully static. Use `generateStaticParams` for `/work/[slug]` and set `dynamicParams = false`, so unknown slugs return 404.
- Default to server components. Add `"use client"` only to components that use state, effects, Motion, Lenis, Embla or browser APIs. Keep client components as leaves: pass data in as props.
- Metadata comes from `generateMetadata` / `metadata` exports, built from `content/` values.
- Page metadata goes through `pageMetadata()` in `lib/seo.ts`. Never hand-build an absolute URL or write `localhost` into output: use `getSiteUrl()`, which returns `null` when the domain is unknown.
- There are no API routes, server actions or middleware.

## Styling

- Use only the tokens from `ui-context.md`: `bg-brand`, `text-ink`, `text-copy`, `text-copy-subtle`, `bg-surface`, `bg-base`, `font-display`, `font-sans`. No hex values, no `bg-[#…]`, and no Tailwind palette colors.
- Follow the radius scale, icon sizes and patterns in `ui-context.md`. Shared patterns (pill CTA, section heading, arrow button, dot grid) live in `components/ui/` and are reused, never re-styled inline.
- Tailwind v4: configure tokens in `app/globals.css` with `@theme`. Do not create `tailwind.config.js`.
- Tailwind scans only the sources listed in `app/globals.css` (`@import "tailwindcss" source(none);` plus `@source` for `app/`, `components/`, `content/` and `lib/`). Class names must live in those folders. If you add a new folder that holds classes, add an `@source` line for it. Example classes in `context/*.md` are never scanned.

## Motion

- Import from `motion/react`. Never install or import `framer-motion` or GSAP.
- Only `components/motion/*` primitives and leaf client components may animate. Every one of them handles `useReducedMotion()`.
- Animate only `transform`, `opacity`, `clip-path` and `filter`. Never animate layout properties such as width, height, top or left (Motion `layout` animations are the exception).

## Content and Media

- Text that describes Prolinks (names, numbers, dates, places, roles) only appears in `content/*.ts`.
- Project copy is copied from `context/source/Prolinks_Project_Portfolio.pdf` **verbatim**. Fix only obvious typos, and log each fix in the tracker.
- Unknown values are the string `"TODO"` (or `null` for optional numbers), listed in the tracker's Human Inputs Needed. Components must not render `"TODO"` in production: use `isTodo()` from `lib/content.ts` to hide that part of the UI.
- Images render only via `components/ui/media-image.tsx`, which uses a plain `<img>` with a `srcset` of Sanity CDN URLs. That one file disables `@next/next/no-img-element` with a comment that explains why (the CDN resizes the media). Use `next/image` nowhere else.
- Project copy and media come from Sanity through `content/cms.generated.json`. Read them only through `lib/projects.ts`, `lib/media.ts` and `lib/project-media.ts`, never by importing the snapshot elsewhere.
- Images picked in code use `getMediaPick` (warns and falls back). Use `findMediaPick` (warns and returns `undefined`, so the caller renders nothing) for decoration that only works as that exact image, such as a cut-out. Use `getMediaByName` (throws) only where the image must exist.
- A client component must never import `lib/media`, `lib/projects` or content, directly or through another module: that ships the whole snapshot to the browser. Put client-safe helpers in their own file (as `lib/work-filters.ts`).
- Never reference `media-source/` from app code.

## Contact Links

- Build every `href` for phone, email or WhatsApp with `lib/contact-links.ts`. Never write `tel:`, `mailto:` or `wa.me` literals in components.
- External links use `target="_blank" rel="noopener noreferrer"`.

## Scripts

- `npm run cms:pull` (`scripts/cms/pull.ts`) writes the snapshot; it is the `prebuild` step. `next dev` does not pull: run it to refresh locally.
- `npm run video:compress -- <file>` (`scripts/video/compress.ts`) prepares a clip for the Studio. It never overwrites the input.
- `npm run cms:audit` (`scripts/cms/audit.ts`) checks published content: GPS in any upload (exit 1), videos over 25 MB, small images, weak alt text, picks in code, unused files, Free-plan use. GPS results are cached by asset id in `.cms-audit-cache.json` (gitignored); `-- --fresh` ignores the cache. Run it before a deploy and after editors add content.
- `npm run assets:prune` in `studio/` lists files no document uses (drafts included); `-- --delete` deletes them. It never touches files uploaded in the last 24 hours.
- When a Studio field label changes, update `docs/editor-guide.md` and the `FIELD` labels in `scripts/cms/audit.ts`.
- The legacy media scripts live in `scripts/media/` (`npm run media:images`, `npm run media:video`, `npm run media:og`). The site no longer reads their output; they stay until the production Sanity import (spec 24 Phase B).
- Scripts are written in TypeScript and run with `tsx`.
- The HTML audit lives in `scripts/audit/html.ts` and runs as `npm run audit` after `npm run build`. It reads `.next/server/app/`, needs no browser, and exits non-zero on a failed check.
- Scripts are idempotent: they skip outputs that are newer than their source, and they print a summary (processed, skipped, failed).

## Security and Privacy

- No secrets in code. Env vars: the optional `NEXT_PUBLIC_SITE_URL`, and `SANITY_PROJECT_ID` / `SANITY_DATASET` for `npm run cms:pull` (public values, no token; in `.env.local` locally and in the host's build environment).
- Do not publish personal registration numbers (for example COREN numbers) unless the owner confirms.

## File Organization

- `app/`: routes and layouts
- `components/{layout,motion,ui,home,work,about,contact}/`: UI
- `content/`: copy, picks, the Sanity snapshot (`cms.generated.json`), and the legacy curation and manifest
- `lib/`: pure helpers
- `types/`: Zod schemas and types
- `scripts/cms/`: the Sanity pull; `scripts/video/`: the compress helper; `scripts/media/`: the legacy pipeline
- `public/media/`: legacy generated media (no longer referenced)

## Definition of Done (every unit)

- `npm run build`, `npx tsc --noEmit` and `npm run lint` all pass with no errors.
