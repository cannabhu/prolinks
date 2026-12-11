Build the `/work` page: a grid of all 11 project cards with sector and status filters that live in the URL (`?sector=&status=`) and reflow with a layout animation. The page stays fully static. It builds no project detail page.

## What to Install

- All required packages are already installed (Motion's `domMax` is already loaded by `MotionProvider`).

## Implementation

1. Work helpers: `lib/work.ts` (pure, no React)
   - `type WorkItem = { project: Project; cover: GeneratedMedia }`.
   - `getWorkItems(): WorkItem[]`, sorted: `ongoing` first, then `completed` by `year` descending, then `unconfirmed` by `number`. The cover is `getCover(project.slug)`.
   - `type WorkFilters = { sector: Sector | "all"; status: "ongoing" | "completed" | "all" }`.
   - `parseFilters(params: { get(name: string): string | null }): WorkFilters`. Invalid or missing values become `"all"`. Validate the sector with the existing sector schema in `types/content.ts` (confirm its name). `"unconfirmed"` is not a valid status filter value.
   - `filterItems(items: WorkItem[], filters: WorkFilters): WorkItem[]`. `status: "all"` keeps every project, including `unconfirmed` ones. `"ongoing"` and `"completed"` keep only projects with exactly that status.
   - `filtersToSearch(filters: WorkFilters): string`. Returns `""` when both are `"all"`, otherwise `?sector=…&status=…` with only the non-`"all"` keys.

2. Project card: `components/work/project-card.tsx` (no hooks, so it renders on the server or in a client tree)
   - Props: `{ project: Project; cover: GeneratedMedia }`. The whole card is a `next/link` to `/work/${project.slug}`: `group block rounded-2xl bg-base transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0`, with a visible focus ring.
   - Image: `relative aspect-[4/3] overflow-hidden rounded-xl` with `MediaImage` (`size-full object-cover`, hover scale 1.04 with `motion-reduce:` resets, `sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"`), a decorative `ArrowButton` at its bottom-right, and a status badge at its top-left.
   - Badge: only for `completed` (`bg-surface text-ink`) and `ongoing` (`bg-brand text-ink`), as `font-display text-sm font-bold uppercase rounded-full px-3 py-1`. **`unconfirmed` projects get no badge.**
   - Below the image: title (`font-display text-xl font-extrabold uppercase leading-tight`), then a line with `MapPin` + `project.location` (omit if `isTodo(location)`), and the sector (`capitalize`) with the year after a separator when `year !== null`, in `text-copy`.
   - Spec 16 reuses this card for related work.

3. Filter bar: `components/work/work-filters.tsx` (client)
   - Props: `{ filters: WorkFilters; onChange: (next: WorkFilters) => void }`.
   - Two groups, each `role="group"` with an `aria-label` ("Filter by sector", "Filter by status"). Chips are `<button type="button" aria-pressed>`, at least 44px tall, `rounded-full font-display font-bold uppercase`. Pressed is `bg-brand text-ink`, unpressed is `bg-surface text-copy`, with focus rings per `ui-context.md`.
   - Sector chips: All, Residential, Commercial, Institutional (the three `Sector` values; "All" resets). Status chips: All, Ongoing, Completed.

4. Index: `components/work/work-index.tsx` (client)
   - Props: `{ items: WorkItem[] }` (all items, from the server page).
   - Inner component: `useSearchParams()` → `parseFilters`. On a chip change, update the URL with `window.history.replaceState(null, "", \`/work${filtersToSearch(next)}\`)` (no scroll, no new history entry). Next integrates the History API with `useSearchParams`, so the view updates. Check the docs for the installed version; if this doesn't update the hook, use `router.replace(url, { scroll: false })`.
   - Render the filter bar, a live count (`<p aria-live="polite">`, "N projects" / "1 project"), and a `<ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">` of the filtered items.
   - Animation: wrap in `LayoutGroup` and `AnimatePresence mode="popLayout" initial={false}`. Each `<li>` is an `m.li` (from `motion/react-m`) with `layout`, `initial={{ opacity: 0, scale: 0.96 }}`, `animate={{ opacity: 1, scale: 1 }}`, `exit={{ opacity: 0, scale: 0.96 }}`, `transition={{ duration: DURATION.hover, ease: EASE }}`, keyed by `project.slug`. Under `useReducedMotion()`, use `transition={{ duration: 0 }}`. No animation on first paint.
   - Empty state when nothing matches (for example residential + completed): a `bg-surface rounded-2xl` box with the UI text "No projects match these filters." and a "Clear filters" button that resets both.
   - Export a wrapper that renders the inner component inside `<Suspense fallback={…}>`. The fallback is a same-height filter-bar placeholder (`h-24`, no content) and the unfiltered cards in the same grid, with no animation. This is what the static HTML contains, so the page is complete without JavaScript and the layout doesn't shift when the filters appear.

5. Page: `app/work/page.tsx` (server)
   - A `max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28` container with `SectionHeading as="h1"`, label "Projects" and heading "Our work", a `DotGrid` (`aria-hidden`) behind it, then `<WorkIndex items={getWorkItems()} />`.
   - **Don't accept the `searchParams` prop and don't call `headers()` or `cookies()`**: that would make the route dynamic. The URL is read only in the client component. No `metadata` export yet (spec 21 owns metadata).

## UI Details

- Tokens only. Chips wrap on small screens, with no horizontal scroll at 375px. Cards use the radius scale from `ui-context.md`.
- Reduced motion: no layout animation, and the `motion-reduce:` classes on the cards apply.
- The header's "Work" link is already active on `/work` and below (spec 05).

## Scope Limits

- Don't build `/work/[slug]` (spec 14). Card links 404 until then.
- Don't add search, sorting controls, pagination, per-chip counts or saved preferences. No `localStorage`.
- Don't show "Completed" or "Ongoing" for `unconfirmed` projects, and don't change any project's `status` or `year`.
- Don't render `"TODO"`: MR Biggs shows only its title, location and sector.
- Don't change the home page, header, footer, motion primitives or `MotionProvider`. Use `m.*` and never `motion.*`.
- Don't add a dependency or a color.

## Notes

- Read `context/architecture-context.md` (Content Model: `ProjectStatus`) and `context/ui-context.md` (Motion: filter reflow) first.
- The home page already links to `/work`, `/work?sector=<residential|commercial|institutional>`. Those links must land on the right filter.
- Update `context/progress-tracker.md` when done and tick 13.

## Check When Done

- `npm run build` lists `/work` as static (not dynamic). `curl -s localhost:3000/work` (production) contains all 11 cards and exactly one `<h1>`.
- Order of cards: Casa Victoria (ongoing), Bells Chemical Laboratory (2024), UNILORIN (2023), Bells Lecture Theatre (2022), then the seven `unconfirmed` projects by number.
- `/work?sector=institutional` shows 5 cards with the Institutional chip pressed. `?status=completed` shows 3, `?status=ongoing` shows 1. `?sector=residential&status=completed` shows the empty state, and "Clear filters" restores 11. `?sector=foo` shows all 11.
- Clicking chips updates the URL without a reload, scroll jump or new history entry. Reloading keeps the filter. The home page's sector cards and "View all" link land on the matching view.
- Cards fade out, fade in and slide to their new positions. Nothing animates on first load. With reduced motion, nothing animates.
- `unconfirmed` projects show no badge. The page contains no `TODO` text.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing, and `grep -rn "motion\.\(li\|div\)" components` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
