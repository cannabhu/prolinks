Run a measured performance and accessibility pass and fix what it finds:
- a repeatable HTML audit script that works without a browser
- the known performance debts from earlier specs
- a Lighthouse run when Chrome is available
- a custom 404 page

Fix only what the numbers point at. Don't redesign anything.

## What to Install

- `node-html-parser` (dev dependency, used only by `scripts/audit/`).
- Lighthouse runs through `npx --yes lighthouse` and is **not** added to `package.json`.

## Implementation

1. Audit script: `scripts/audit/html.ts` (`npm run audit`)
   - Reads the prerendered HTML in `.next/server/app/` after `npm run build` (check the exact file names for `/`, `/work`, `/work/<slug>` ×11, `/about`, `/contact`) and exits non-zero on any failure. Checks per page:
     - exactly one `<h1>`; heading levels never skip downward (h1 → h2 → h3)
     - `<html lang>` is set; no duplicate `id`s; every `aria-labelledby` target exists
     - at most one `<img>` has `fetchpriority="high"` and none of the others is eager: all remaining `<img>` have `loading="lazy"`; every `<img>` has `alt`, `width` and `height`; every `<img srcset>` has `sizes`
     - every `<a>` and `<button>` has an accessible name (text, `aria-label`, `aria-labelledby`, or an `<img alt>` inside)
     - no `<video>` element, no `.mp4` in any `src` or `href`, and no `TODO` text
   - It also prints, per page: HTML size, and the gzipped total of the unique `<script src>` and `<link rel=stylesheet>` files the page references (resolve them under `.next/`). **Targets: JavaScript ≤ 200 KB gzipped and CSS ≤ 40 KB gzipped per page.** Over target is a warning, not a failure: record the numbers and fix only cheap wins (an unused import, a heavy icon import).
   - Add `.lighthouse/` to `.gitignore`.

2. Lighthouse run (skip if no Chrome is available; say so in the tracker and list it as owner-run)
   - `npm run build && npm start`, then `npx --yes lighthouse <url> --form-factor=mobile --output=json --output-path=.lighthouse/<name>.json --chrome-flags="--headless"` for `/`, `/work`, `/work/sidi-ayokas-place`, `/about` and `/contact`. Record the four category scores and LCP, CLS and TBT in the tracker. This is the baseline, taken after spec 19 and with the owner's real contact values in place, so the contact bar and floating WhatsApp button render. Re-run after the fixes below. **Target: 90 or more for Performance, Accessibility, Best Practices and SEO on `/`, `/work` and the project page** (SEO will lack metadata until spec 21: note that, don't fix it here).

3. Scope Tailwind's scanning: edit `app/globals.css`
   - Replace `@import "tailwindcss";` with `@import "tailwindcss" source(none);` and add `@source` lines (paths relative to `app/globals.css`) for `../app`, `../components`, `../content`, `../lib`. This stops Tailwind scanning `context/*.md`, whose example classes (`bg-yellow-400`, `text-gray-600`) leaked into the CSS. Check the installed Tailwind docs for the exact syntax.
   - Verify: after a build, the CSS contains none of those example classes, is smaller than before (record both sizes), and a spot-check of `/`, `/work`, a project page, `/about` and `/contact` shows no missing styles. Update `context/code-standards.md` (Styling) with the new source rule.

4. Portrait image tier: edit `scripts/media/build-images.ts`
   - In `targetWidths`, when the oriented source is portrait (`height > width`), publish only the tiers up to 1280. This stops 7 MP portrait phone photos at 2048 wide. Don't change quality, and don't bound by height (that would break the `w` descriptors).
   - Run `npm run media:images`. It reports the now-unreferenced `-2048.webp` files of portrait images: delete exactly those (they are generated output) and re-run to confirm nothing is reported. Record the count of `-2048.webp` files over 450 KB (36 before) and `du -sh public/media` (89 MB before).
   - Confirm `MediaImage` still describes each file by its real width (the manifest's `width` is the largest published file).

5. Trim client props: edit `lib/work.ts`, `components/work/project-card.tsx`
   - `getWorkItems()` returns items whose `project` contains only `slug`, `title`, `location`, `sector`, `status` and `year` (define `ProjectCardData = Pick<Project, …>` and use it as `WorkItem["project"]`). `ProjectCard` accepts `ProjectCardData`, so `RelatedWork` (which passes a full `Project`) still type-checks. `filterItems` only needs `sector` and `status`.
   - Verify: the production HTML of `/work` no longer contains project copy or `TODO` in its embedded data (`curl -s localhost:3000/work | grep -c "TODO"` is 0).

6. Loading discipline: verify with the audit and the network panel; fix only failures
   - Lightbox images and mp4 files must not load before the user opens or clicks. Exactly one eager image per page (the LCP image); everything else lazy.

7. `sizes` audit
   - Make a table in the tracker of every `MediaImage` usage (file, `sizes`, actual rendered width at 375, 768 and 1280px). Correct any `sizes` that overstates the real width by more than about 25%. If Lighthouse ran, its "Properly size images" audit should report no savings above 50 KB on the five pages.

8. Accessibility
   - Colors: list every use of `text-copy-subtle` and `text-base/80`. Each must be large text or sit on a dark overlay; fix any that fail 4.5:1 for body text.
   - Lighthouse Accessibility is 90 or more where it ran, and the audit script passes.
   - Owner-run manual pass, recorded as a checklist in the tracker (don't mark it done yourself): skip link first Tab stop; header and mobile menu (Esc, focus return); the home carousel, project slider and lightbox by keyboard; filter chips (`aria-pressed`); `<details>` on `/about`; the video play button; one VoiceOver or NVDA run through `/`, `/work` and a project page.

9. 404 page: `app/not-found.tsx` (server)
   - Wrap in `PageTransition`. Inside `max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28`: `SectionHeading as="h1"` with label "404" and heading "Page not found", a `PillCta href="/"` labelled "Back to home" and a `TextLink href="/work"` labelled "View our work". UI strings only, no metadata.
   - Verify `/work/nope` and `/nope` return HTTP 404 with this page.

10. Docs: add `scripts/audit/` to `architecture-context.md` → System Boundaries and `code-standards.md` → Scripts (`npm run audit`).

## Scope Limits

- Don't add per-page metadata, Open Graph images, a sitemap or JSON-LD (spec 21).
- Don't change the design, copy, content, routes or animation behavior. No new fonts or font weights.
- Don't lower image quality, switch image formats, or change the 640/1280/2048 scheme beyond step 4.
- Don't add a runtime dependency. Don't commit Lighthouse output.
- Don't mark the manual accessibility checklist as passed.

## Notes

- Read the spec log's "Next to generate" list for 20, `context/project-overview.md` (Success Criteria 4 and 5) and the tracker's notes on 13, 15 and 16 first.
- If a fix would need more than a small, local change, record it under Open Questions and move on.
- Update `context/progress-tracker.md` when done and tick 20, with the before and after numbers.

## Check When Done

- `npm run build && npm run audit` passes for all 15 pages and prints the size table. The one-`<h1>`, one-eager-image, `alt`/`width`/`height`, `sizes`, accessible-name, no-`TODO` and no-`<video>` checks pass everywhere.
- Built CSS has none of the leaked example classes and is smaller. The five key pages look unchanged.
- Portrait images have no `-2048.webp`. The count of `-2048.webp` files over 450 KB is down from 36, `public/media` is smaller, and `npm run media:images` reports no orphans.
- `/work` embeds no project copy or `TODO`.
- Lighthouse scores before and after are in the tracker (or the tracker says why it couldn't run and lists the owner-run steps).
- `/work/nope` and `/nope` show the 404 page with status 404.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck`, `npm run lint` and `npm run audit` pass.
