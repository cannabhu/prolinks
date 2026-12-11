Finish the project page:
- a video section for projects that have clips (click to play, nothing downloaded until then)
- a "Related work" row of three cards
- the contact CTA band, extracted from the home page into a shared component

This completes `/work/[slug]` and Phase 3.

## What to Install

- All required packages are already installed.

## Implementation

1. Shared CTA band: create `components/ui/contact-band.tsx` (server) and edit `components/home/contact-cta.tsx`
   - Move the whole body of `ContactCta` into `ContactBand`, with one prop `{ id: string }`. The section gets `id={id}` and the heading gets `` id={`${id}-heading`} `` (and `aria-labelledby` to match). Contents, classes and behavior are unchanged: the contact pills from `getContactActions()`, or a single "Contact us" pill to `/contact` when there are none, and never a `tel:`, `mailto:`, `wa.me` or `TODO` outside the helpers.
   - `components/home/contact-cta.tsx` becomes `export function ContactCta() { return <ContactBand id="contact-cta" />; }`. The home page's HTML must not change (same ids, same markup).

2. Video player: `components/work/video-player.tsx` (client)
   - Props: `{ media: GeneratedMedia }` (a `video` entry with `src` and `poster`). Throw if `src` or `poster` is missing.
   - Before the first play, render a wrapper `relative overflow-hidden rounded-2xl bg-surface` with `style={{ aspectRatio: \`${media.width} / ${media.height}\` }}`, an `<img src={media.poster} alt={media.alt} loading="lazy" className="size-full object-cover" style={blur background}>`, and a centered play button: a 72px `bg-brand rounded-full` with a `Play` icon (`size-8`, ink, filled), `aria-label` "Play video", a hover scale and `motion-reduce:` resets, and a focus ring (`outline-ink`).
   - On click, replace the image with `<video src={media.src} poster={media.poster} muted playsInline autoPlay controls aria-label={media.alt} className="size-full object-cover">` and move focus to it. No `<video>` element exists before the click, so no video bytes are requested until then. Don't loop. The clips have no audio, so add no volume UI.

3. Video section: `components/work/project-videos.tsx` (server)
   - `const videos = getVideos(project.slug)`. If empty, return `null` (no heading, no box).
   - `<section aria-labelledby="video-heading" className="py-12 md:py-20">` in `max-w-7xl mx-auto px-5 md:px-8`, with `SectionHeading` (label "Project", heading "Video" or "Videos" by count, `id="video-heading"`).
   - Items in `flex flex-col gap-8 md:flex-row md:items-start`. A landscape clip (`width >= height`) is `w-full md:flex-[2]`; a portrait clip is `w-full max-w-sm mx-auto md:mx-0 md:flex-1`. Each item is wrapped in `Reveal`.

4. Related work: `components/work/related-work.tsx` (server)
   - Props: `{ project: Project }`. `getRelatedProjects(project.slug, 3)` mapped to `{ project, cover: getCover(project.slug) }` and rendered with the existing `ProjectCard`. Include every project it returns, including MR Biggs (its card shows only title, location and sector). Don't re-sort.
   - `<section aria-labelledby="related-heading" className="py-12 md:py-20">` in `max-w-7xl mx-auto px-5 md:px-8`. From `lg`, a 12-column grid: `SectionHeading` (label "Projects", heading "Related work", `id="related-heading"`) in 3 columns with a `DotGrid` (`aria-hidden`) behind it, and the cards in 9 columns as `grid gap-6 sm:grid-cols-3`. Below `lg`, heading first, then cards (`grid-cols-1 sm:grid-cols-3`). Each card is wrapped in `Reveal`.

5. Page: edit `app/work/[slug]/page.tsx`
   - After `<ProjectGallery … />`, render `<ProjectVideos project={project} />`, `<RelatedWork project={project} />` and `<ContactBand id="project-contact" />`. Change nothing else.

## UI Details

- Tokens only. Tap targets at least 44px. Focus rings per `ui-context.md`.
- Reduced motion: no reveals, no hover scale. Play still works (it is user-initiated).
- No horizontal scroll at 375px. The portrait clip is centered and at most `max-w-sm`.

## Scope Limits

- Don't build custom video controls, autoplay without a click, looping, captions or a volume control.
- Don't put video in the lightbox, and don't re-encode or add clips (spec 04's output is final).
- Don't change the hero, case study, galleries, `/work`, the home page's look, `ProjectCard`, the footer or the motion primitives.
- Don't change `lib/contact-links.ts` or `getRelatedProjects`.
- Don't build `/contact` (spec 18).
- Don't add a dependency or a color, and don't render `"TODO"`.

## Notes

- Read `components/home/contact-cta.tsx`, `components/work/project-card.tsx`, `lib/media.ts` (`getVideos`) and the spec log findings (15 → 16) first.
- Clips that exist: `wings-of-shelter/duplex-walkthrough` (1280×720), `sidi-ayokas-place/street-walkthrough` (1280×720) and `slab-concrete-pour` (720×1280). The other nine projects show no video section.
- Update `context/progress-tracker.md` when done, tick 16, and note that Phase 3 (Work) is complete.

## Check When Done

- `/work/wings-of-shelter` shows one video and `/work/sidi-ayokas-place` shows two side by side (landscape and portrait) under "Videos". The other nine pages have no video section and no empty heading.
- Before clicking, the page HTML has no `<video>` and the network panel shows no `.mp4` request. The poster image is lazy. Clicking plays the clip muted with native controls and focus on the video, and requests the mp4 only then. Enter and Space on the play button also work.
- Related work: three cards, none the current project, same-sector ones first (for `casa-victoria` the first is `wings-of-shelter`). Each links to a working page.
- The CTA band appears at the bottom of every project page with the id `project-contact`, and the home page still has exactly one `#contact-cta` whose HTML is unchanged. There are no duplicate ids on either page.
- In a production build with all contact values `TODO`, the project pages (including `mr-biggs-akobo`) show only the "Contact us" pill: `curl -s localhost:3000/work/mr-biggs-akobo | grep -cE "tel:|mailto:|wa.me|TODO"` prints 0.
- At 375px: heading before cards, one column, the portrait clip centered, no horizontal scroll. With reduced motion nothing animates.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
