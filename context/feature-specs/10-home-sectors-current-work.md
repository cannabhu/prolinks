Replace the `sectors` and `current-work` placeholders on `/` with their real sections:
- three sector cards, plus a "View all" cell
- a "Current work" section that lists the projects whose `status` is `"ongoing"`

Today only Casa Victoria is ongoing (six projects are `unconfirmed`), so the section must look right with one card and keep working as the owner confirms more. It adds no `/work` page and no filtering logic.

## What to Install

- All required packages are already installed.

## Implementation

1. Content: edit `content/home.ts`
   - Add `sectorImages: Record<Sector, { slug: ProjectSlug; name: string }>`, using `Sector` and `ProjectSlug` from `types/content.ts`. Explicit choices, all 2000px or wider:
     - `residential`: `wings-of-shelter` / `front-elevation`
     - `commercial`: `sidi-ayokas-place` / `render-front-elevation`
     - `institutional`: `unilorin-faculty-of-law` / `front-approach`
   - Each resolves through `getMediaByName`, so a wrong name fails the build. The owner can swap any line.

2. Sector card: `components/home/sector-card.tsx` (server)
   - Props: `{ sector: Sector; count: number; image: GeneratedMedia }`.
   - The whole card is a `next/link` to `/work?sector=${sector}` (spec 13 reads this param). Style it `group block rounded-2xl bg-base transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0`, with a visible focus ring.
   - An `aspect-[4/3] rounded-xl overflow-hidden` image (`MediaImage`, `sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 100vw"`, `className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"`).
   - Under it, the sector name (`font-display text-xl md:text-2xl font-extrabold capitalize`) and the count (`text-copy`): `"N project"` or `"N projects"`. The sector name is the schema value styled with CSS. No descriptions: the PDF has none.

3. Sectors section: `components/home/sectors.tsx` (server)
   - `<section id="sectors" aria-labelledby="sectors-heading" className="scroll-mt-16 md:scroll-mt-20 py-20 md:py-28">` in `max-w-7xl mx-auto px-5 md:px-8`. Heading: `SectionHeading` with label "Sectors" and heading "Sectors we serve" (UI labels), `id="sectors-heading"`.
   - A `<ul>` grid, 1 column on mobile, 2 from `md`, 4 from `lg`. The cards are `SectorCard`s for `["residential", "commercial", "institutional"]` (the `Sector` values, in that order), each wrapped in `Reveal as="li"` with `delay={index * 0.08}`. The count is `getProjectsBySector(sector).length`.
   - The fourth cell is a "View all" link: the label "View all" (`font-display font-bold uppercase text-copy`) above `ArrowButton href="/work" label="View all projects"`. Align it to the bottom of the row on `lg` and below the cards elsewhere.
   - Don't add cards for `industrial` or `infrastructure`: no projects use them.

4. Current work card: `components/home/current-work-card.tsx` (server)
   - Props: `{ project: Project; wide?: boolean }`. A `next/link` to `/work/${project.slug}`, `group relative block overflow-hidden rounded-2xl`, aspect `aspect-[16/10]` (or `aspect-[16/9] md:aspect-[21/9]` when `wide`).
   - Background: `MediaImage` with `getCover(project.slug)`, `object-cover` and the same hover scale as step 2. `sizes="(min-width:768px) 50vw, 100vw"` (`100vw` when `wide`).
   - A floating panel bottom-left: `absolute bottom-4 left-4 right-4 md:right-auto md:max-w-md rounded-2xl bg-base p-5 shadow-xl flex items-center justify-between gap-4`. It holds the title (`font-display text-xl md:text-2xl font-extrabold uppercase leading-[0.95]`), then meta lines at `text-copy text-base` with `size-4` icons: `MapPin` + `project.location`, and `Calendar` + `` `${project.year} – Present` `` (only when `project.year !== null`; "Present" is a UI word for an ongoing project). A decorative `ArrowButton` sits at the right.

5. Current work section: `components/home/current-work.tsx` (server)
   - `const ongoing = getProjectsByStatus("ongoing")`, sorted by `year` descending (`null` last), then `number`. If it is empty, **return `null`** (no placeholder, no empty box).
   - `<section id="current-work" aria-labelledby="current-work-heading" …>` with `SectionHeading align="center"`, label "Projects" and heading "Current work", `id="current-work-heading"`. A `DotGrid` (`aria-hidden`) behind the top-left of the grid, as in the template.
   - The grid is `grid gap-4 md:grid-cols-2`. With one project, it renders a single `wide` card across the full width. With an odd count above one, the first card spans both columns (`md:col-span-2`, `wide`). Otherwise two columns of normal cards.
   - Wrap each card in a `Reveal` (fade-up); don't use `ImageReveal` here. Under the grid, a centered `TextLink href="/work"` with "View all work".

6. Home page: edit `app/page.tsx`
   - Add `sectors: <Sectors />` and `"current-work": <CurrentWork />` to the `implemented` lookup. Don't touch `homeSections`.

## UI Details

- Tokens only. Section spacing `py-20 md:py-28`. Tap targets at least 44px. Focus rings per `ui-context.md` (`outline-brand` on images).
- Text on the floating panel sits on `bg-base`, so it needs no overlay. Reduced motion is handled by the primitives and the `motion-reduce:` classes.
- No horizontal scroll at 375px.

## Scope Limits

- Don't build `/work` or `/work/[slug]`, or any filtering. The links 404 until specs 13–14.
- Don't write sector descriptions, and don't add dates or statuses that aren't in `content/projects.ts`. "Present" appears only for `status: "ongoing"`.
- Don't change any project's `status` or `year`.
- Don't build the previous-work mosaic, stats or any later section (spec 11+).
- Don't change the hero, capabilities, about, header or footer, motion primitives or `homeSections`.
- Don't add a dependency or a color.

## Notes

- Read `context/ui-context.md` (Signature Patterns: floating card, round arrow button) and `context/project-overview.md` (Out of Scope) first.
- When the owner confirms project statuses (tracker → Open Questions), this section grows with no code change. The mixed-count layout rules above exist for that day.
- Update `context/progress-tracker.md` when done and tick 10.

## Check When Done

- `/` shows sectors and current work in order after the about section, followed by the remaining placeholders.
- Sectors: three cards labelled Residential, Commercial and Institutional with counts 2, 4 and 5 (matching `content/projects.ts`), each linking to `/work?sector=<sector>`, plus a "View all" cell linking to `/work`. No industrial or infrastructure card.
- Current work: exactly one wide card for Casa Victoria with "2026 – Present" and its location, linking to `/work/casa-victoria`.
- Temporary checks in `content/projects.ts` (revert afterwards): setting a second project to `ongoing` gives two normal cards; a third gives a wide first card plus two; setting none makes the section absent from the HTML.
- `getMediaByName` throws at build for a wrong `sectorImages` name (try one, then revert).
- Reduced motion: hover transitions and reveals are disabled. At 375px there is no horizontal scroll and the cards stack.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
