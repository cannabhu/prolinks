Add the photo sections to `/work/[slug]`:
- a "Gallery" of `design` images in an asymmetric mosaic
- a "Process of construction" grid of `progress` images
- a keyboard-operable lightbox that opens from either

Each section hides itself when the project has no images for it. Video and related work are spec 16.

## What to Install

- All required packages are already installed. The lightbox reuses `Carousel` (Embla), so no new package.

## Implementation

1. Media helpers: edit `lib/project-media.ts`
   - `getGalleryImages(slug)`: the project's `design` images, in order, **excluding** the case-study image (`getCaseStudyImage(slug)`, matched by `slug` and `name`).
   - `getProgressImages(slug)`: the project's `progress` images, in order, excluding the same case-study image. Some projects have no `design` images, so their case-study image is a `progress` photo and must not repeat in the grid.

2. Carousel options: edit `components/ui/carousel.tsx`
   - Add `startIndex?: number` (passed to Embla's `startIndex`, default 0) and `indicator?: "dots" | "count"` (default `"dots"`). With `"count"`, replace the dots with text `N / M` (`font-display text-sm font-bold text-base`, `aria-live="polite"`). Defaults must leave the existing hero and project sliders unchanged.

3. Lightbox: `components/work/lightbox.tsx` (client)
   - Props: `{ images: GeneratedMedia[]; openIndex: number | null; onClose: () => void; label: string }`.
   - A native `<dialog>` as in `components/layout/mobile-menu.tsx`: `fixed inset-0 size-full max-h-none max-w-none m-0 border-0 bg-ink/95 p-0 text-base`, `data-lenis-prevent`, `aria-label={label}`, open transition with Tailwind `starting:opacity-0` and `starting:scale-[0.98]` plus `motion-reduce:transition-none`.
   - When `openIndex` becomes non-null: call `showModal()` **first**, then mount the carousel (so Embla measures a visible container). When the dialog closes (`onClose` event, Esc, close button, or a click on the backdrop, i.e. `event.target === dialog`), unmount the carousel and call `onClose()`. Lock page scroll while open (`document.body.style.overflow`, restored on close and unmount), as the mobile menu does.
   - Inside: a 44px `X` close button (top-right, `outline-brand`) and `Carousel` with `label`, `startIndex={openIndex}`, `indicator="count"`, one slide per image. Each slide is `h-[calc(100dvh-7rem)] flex items-center justify-center px-12` with `MediaImage` (`transparent`, `sizes="100vw"`, `className="max-h-full max-w-full size-auto object-contain"`), so tall portrait photos (for example 1816×4032) show fully, uncropped. Show the image's `alt` as a caption under the image (`text-base text-sm text-center`).
   - Don't mount a carousel, and don't load any lightbox image, until the dialog opens (closed-dialog images must not be requested).
   - Use a **fade and scale open, not a shared `layoutId` zoom**: shared-layout transitions don't combine reliably with a top-layer `<dialog>`, a swiping carousel and the crop-to-contain change. Update `ui-context.md` → Motion (the lightbox row) and `roadmap.md` (spec 15) to say so.
   - Focus: the dialog's close button takes focus on open. On close, return focus to the tile that opened it (the parent passes and restores the opener).

4. Gallery: `components/work/gallery.tsx` (client)
   - Props: `{ images: GeneratedMedia[]; layout: "mosaic" | "grid"; label: string }`. Holds `openIndex` state and a ref to the last-clicked tile.
   - `mosaic`: `grid grid-cols-1 gap-4 md:grid-cols-12`, tile heights `h-64 md:h-80`, column spans from `md` by index repeating `[7, 5, 5, 7]`. `grid`: `grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4`, tiles `aspect-[4/3]`.
   - Each tile is a `<button type="button" aria-haspopup="dialog">` (`group relative overflow-hidden rounded-xl cursor-zoom-in`, focus ring `outline-ink`), carrying the span class, with `MediaImage` (`size-full object-cover`, hover scale 1.04 with `motion-reduce:` resets, `sizes` matching the layout). Its accessible name comes from the image's `alt`. Wrap each tile in `Reveal` (fade-up, `delay = Math.min(index * 0.05, 0.3)`).
   - Render `<Lightbox images openIndex onClose label />` after the grid.

5. Sections: `components/work/project-gallery.tsx` (server)
   - Props: `{ project: Project }`. Two sections, each omitted entirely (no heading, no empty box) when its list is empty:
     - "Gallery": `getGalleryImages`, `layout="mosaic"`, `SectionHeading` label "Project" and heading "Gallery" (`id="gallery-heading"`).
     - "Process of construction": `getProgressImages`, `layout="grid"`, `SectionHeading` label "Project" and heading "Process of construction" (`id="progress-heading"`).
   - Each `<section aria-labelledby="…" className="py-12 md:py-20">` in `max-w-7xl mx-auto px-5 md:px-8`. The lightbox labels are `` `${project.title} gallery` `` and `` `${project.title} construction photos` ``.

6. Page: edit `app/work/[slug]/page.tsx`
   - Render `<ProjectGallery project={project} />` after `<CaseStudy … />`. Change nothing else.

## UI Details

- Tokens only. Tap targets at least 44px (tiles are larger, and the lightbox buttons are 44px). Focus rings: `outline-ink` on the page, `outline-brand` in the lightbox.
- Reduced motion: no tile reveals or hover scale, an instant dialog open, and the carousel jumps.
- No horizontal scroll at 375px.

## Scope Limits

- Don't build video, related work or a CTA band (spec 16).
- Don't add pinch-zoom, pan, download, share, thumbnails strips or fullscreen buttons.
- Don't use `layoutId` or `AnimatePresence` for the lightbox.
- Don't show the case-study image again in either section.
- Don't change the project hero, the case study, `/work`, the home page or the motion primitives. The only change to `Carousel` is the two optional props.
- Don't edit `alt` text or media curation, and don't use `next/image`.
- Don't add a dependency or a color.

## Notes

- Read `context/ui-context.md` (Motion, Images), `components/layout/mobile-menu.tsx` (the dialog pattern) and the spec log findings (14 → 15) first.
- Expected counts per project (gallery / construction photos), after the case-study image is skipped: `bells-lecture-theatre` 0 / 11, `bells-chemical-laboratory` 4 / 12, `casa-victoria` 1 / 0, `fedpoly-ede-civil-engineering-lab` 4 / 0, `hallmark-university` 0 / 9, `hoslad-office-building` 0 / 0, `mr-biggs-akobo` 5 / 4, `sidi-ayokas-place` 7 / 12, `unilorin-faculty-of-law` 11 / 12, `westgate-mall` 1 / 6, `wings-of-shelter` 3 / 0.
- Update `context/progress-tracker.md` when done and tick 15.

## Check When Done

- Each project page shows the expected tile counts above. `hoslad-office-building` has neither section and no empty heading. No tile repeats the case-study image.
- Clicking a tile opens the lightbox at that photo. Next, previous, ArrowLeft, ArrowRight and swiping move through that section's photos, wrapping around, with an "N / M" counter and the caption. Esc, the close button and a backdrop click close it, and focus returns to the tile.
- Tab stays inside the open dialog. Page scroll is locked, and the wheel doesn't scroll the page behind it.
- A tall progress photo (for example on `bells-chemical-laboratory`) shows fully uncropped, with no blur background around it.
- With the dialog closed, the network panel shows no lightbox image requests.
- Reduced motion: nothing animates, and the carousel jumps. At 375px the mosaic is one column, the construction grid has two, and there is no horizontal scroll.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing, and `grep -rn "layoutId" components` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
