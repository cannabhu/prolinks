Replace the `previous-work` and `stats` placeholders on `/` with their real sections:
- a "Previous work" mosaic of images from **completed** projects, bleeding to the right edge
- a row of four count-up stat tiles next to a photo that bleeds to the left edge

Every number comes from content or is computed from it. This spec builds no `/work` page.

## What to Install

- All required packages are already installed.

## Implementation

1. Content: edit `content/home.ts`
   - Add `previousWorkImages`: a readonly array of `{ slug: ProjectSlug; name: string }`, in mosaic order. Explicit choices, all 1800px or wider, from the three projects whose `status` is `"completed"`:
     1. `unilorin-faculty-of-law` / `render-aerial`
     2. `bells-chemical-laboratory` / `front-elevation`
     3. `bells-lecture-theatre` / `front-elevation`
     4. `unilorin-faculty-of-law` / `render-corner`
     5. `bells-chemical-laboratory` / `bench-rows`
     6. `bells-lecture-theatre` / `entrance-view`
     7. `unilorin-faculty-of-law` / `library-render-front`
   - Add `statsImage: { slug: "westgate-mall", name: "upper-floors" }`, a construction photo (2048×1536). It is an unverified choice; the owner can swap it.

2. Home helpers: `lib/home.ts`
   - `getPreviousWorkTiles(): { project: Project; media: GeneratedMedia }[]`. It resolves each `previousWorkImages` entry with `getMediaByName` and `getProject`. **It throws if any entry's project is not `status === "completed"`**, so an unconfirmed or ongoing project can't appear as previous work by accident (the build fails with a clear message).
   - `getSiteStats(): { label: string; value: number; suffix?: string }[]`, in this order, each computed or cited:
     - `{ label: "Years experience", value: company.yearsOfExperience, suffix: "+" }`
     - `{ label: "Established", value: company.founded }`
     - `{ label: "Projects", value: getProjects().length }`
     - `{ label: "Sectors", value: new Set(getProjects().map((p) => p.sector)).size }`
   - Don't add awards, clients, employees or any figure the sources don't give.

3. Previous work: `components/home/previous-work.tsx` (server)
   - `const tiles = getPreviousWorkTiles()`. If empty, return `null`.
   - `<section id="previous-work" aria-labelledby="previous-work-heading" className="scroll-mt-16 md:scroll-mt-20 overflow-x-clip py-20 md:py-28">`. A 12-column grid from `lg`: text in 4 columns, mosaic in 8, with the mosaic running past the container to the right edge of the viewport (`lg:-mr-[max(2rem,calc((100vw-80rem)/2+2rem))]`, as in `about-teaser.tsx`). Below `lg`, the text first, then the mosaic.
   - Text: `SectionHeading` with label "Projects" and heading "Previous work" (`id="previous-work-heading"`), a `DotGrid` (`aria-hidden`) behind it, and `TextLink href="/work"` with "View all projects". **No paragraph:** the sources have no copy for this section.
   - Mosaic: `grid grid-cols-2 gap-0 md:grid-cols-6 auto-rows-[9rem] md:auto-rows-[11rem]`. Column spans from `md`, by tile index, repeating if there are more tiles: `[4,2, 2,2,2, 3,3]` (the first tile also spans both columns on mobile). Each tile is a `Reveal` wrapper (fade-up, `delay = Math.min(index * 0.06, 0.4)`) carrying the span class, around a `next/link` to `/work/${project.slug}` with `aria-label={project.title}`.
   - Tile: `group relative block size-full overflow-hidden`, `MediaImage` (`size-full object-cover`, hover scale 1.04 with `motion-reduce:` resets, `sizes="(min-width:1024px) 40vw, 50vw"`), and a caption (`font-display font-bold uppercase text-base text-sm`) bottom-left over a `bg-gradient-to-t from-ink/70 to-transparent` strip, shown on hover and keyboard focus (`opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity motion-reduce:transition-none`). The caption is `project.title`.

4. Stats: `components/home/stats.tsx` (server)
   - `<section id="stats" aria-label="Prolinks in numbers" …>` with `py-20 md:py-28 overflow-x-clip`. A grid from `lg`: photo in 5 columns, tiles in 7, with the photo bleeding to the left viewport edge (mirror of the right bleed: `lg:-ml-[max(2rem,calc((100vw-80rem)/2+2rem))]`). Below `lg`: photo, then tiles.
   - Photo: `ImageReveal` (`aspect-[4/3] rounded-none`) with `MediaImage` for `getMediaByName(...homeContent.statsImage)`, `sizes="(min-width:1024px) 40vw, 100vw"`.
   - Tiles: a `<dl>` with `grid grid-cols-2 md:grid-cols-4`, one `<div>` per `getSiteStats()` entry, alternating `bg-surface` (odd) and `bg-brand` (even). Each tile is `aspect-square flex flex-col-reverse justify-center p-4`, with the label in a `<dt>` (`font-display text-sm font-bold uppercase text-ink`) and the number in a `<dd>` (`Counter`, `font-display text-4xl md:text-5xl font-extrabold text-ink`). The number is visually first and the label second, but the `<dt>` comes first in the DOM. Wrap each tile in `Reveal`.
   - Add a `DotGrid` (`aria-hidden`) behind the tiles' top right.

5. Home page: edit `app/page.tsx`
   - Add `"previous-work": <PreviousWork />` and `stats: <Stats />` to the `implemented` lookup. Don't touch `homeSections`.

## UI Details

- Tokens only. Tap targets at least 44px (the mosaic tiles are large links). Focus rings per `ui-context.md` (`outline-brand` on images, with `outline-offset-[-4px]` so they aren't clipped).
- Reduced motion: handled by the primitives and the `motion-reduce:` classes.
- No horizontal scroll at 375px, including the two bleeding blocks.

## Scope Limits

- Don't write any copy for these sections. Labels only ("Projects", "Previous work", "View all projects", "Years experience", "Established", "Projects", "Sectors").
- Don't include stats from the design template (employees, awards, clients) or any figure that isn't computed from content or cited from the PDFs.
- Don't put an `ongoing` or `unconfirmed` project in the mosaic, and don't change any project's `status`.
- Don't build `/work` or `/work/[slug]`. The links 404 until specs 13–14.
- Don't build the testimonials, clients or CTA sections (spec 12).
- Don't change the hero, capabilities, about, sectors, current work, header or footer, motion primitives or `homeSections`.
- Don't add a dependency or a color.

## Notes

- Read `context/ui-context.md` (Signature Patterns: mosaic, stat tiles) and `context/roadmap.md` (spec 11) first.
- Only 3 projects are `completed` today. When the owner confirms more statuses (tracker → Open Questions), add rows to `previousWorkImages`. The completed-only rule keeps that safe.
- The mosaic uses mostly 3D renders (UNILORIN's completed photos are about 1000px wide, too small). Record in the tracker which images were used. The mosaic list and `statsImage` are unviewed choices that need the owner's eye.
- Update `context/progress-tracker.md` when done and tick 11.

## Check When Done

- `/` shows previous work and stats in order after current work, followed by the remaining three placeholders.
- Previous work: 7 tiles, each linking to `/work/<slug>` of a `completed` project, with a hover or focus caption equal to the project title.
- Setting any `previousWorkImages` slug to `casa-victoria` or an `unconfirmed` project makes `npm run build` fail with the message from `getPreviousWorkTiles` (try one, then revert).
- Stats: four tiles reading 25+, 2001, 11 and 3, with labels Years experience, Established, Projects and Sectors. The values appear in the server HTML (`curl -s localhost:3000 | grep -o "2001"`), and count up when scrolled into view. `grep -rnE "\b(2001|11|25)\b" components/home lib/home.ts` finds no literal figures.
- Reduced motion: counters show final values, reveals and hover transitions are off. At 375px there is no horizontal scroll, the mosaic has two columns and the stats show 2×2.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
