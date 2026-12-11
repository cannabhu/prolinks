Replace the temporary preview on `/` with the home page shell: ten empty, anchored sections in their final order. Build the four shared UI pieces every home section will use: `SectionHeading`, `ArrowButton`, `DotGrid` and `TextLink`. The preview content moves to a development-only page. This spec adds no real section content.

## What to Install

- All required packages are already installed.

## Implementation

1. Section list: `components/home/sections.ts`
   - Export `homeSections` as a readonly array of `{ id, title, spec }`, in this order:

   | id | title | spec |
   |---|---|---|
   | `hero` | Hero | 08 |
   | `capabilities` | Capabilities | 09 |
   | `about` | About | 09 |
   | `sectors` | Sectors | 10 |
   | `current-work` | Current work | 10 |
   | `previous-work` | Previous work | 11 |
   | `stats` | Stats | 11 |
   | `testimonials` | Testimonials (hidden by flag) | 12 |
   | `clients` | Clients (hidden by flag) | 12 |
   | `contact-cta` | Contact call to action | 12 |

   - Later specs replace a placeholder with its real section and keep the same `id`. Ids never change. The titles are development labels, not site copy.

2. Placeholder: `components/home/section-placeholder.tsx` (server)
   - Props: `{ id, title, spec }`. Renders `<section id={id} aria-label={title} className="scroll-mt-16 md:scroll-mt-20">`.
   - In development (`process.env.NODE_ENV !== "production"`), the section holds a `max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28` container with a dashed `border-copy-subtle rounded-2xl bg-surface` box (min height `min-h-[40vh]`) that shows the title and "Spec NN", so the order and anchors can be checked by eye. In a production build, render the `<section>` with no children (the anchors still exist).

3. Home page: edit `app/page.tsx`
   - Replace its entire content with a server component that maps `homeSections` to `SectionPlaceholder`. No `<main>` (the layout owns it), no `<h1>` yet (spec 08 adds it with the hero).
   - Move the old temporary preview (swatches, cover grid, video grid and motion demo) to `app/dev/page.tsx` with `git mv`-style preservation of its code. At the top of that page's component, call `notFound()` from `next/navigation` when `process.env.NODE_ENV === "production"`, so it renders only in development and is a static 404 in builds. Don't link to it anywhere.

4. Shared UI pieces in `components/ui/`
   - `section-heading.tsx` (server): props `{ label: string; heading: string; as?: "h1" | "h2"; align?: "left" | "center"; invert?: boolean }`. It renders the label (`font-display text-xl md:text-2xl font-medium uppercase tracking-tight`) above the heading, which uses `Reveal variant="mask"` with `font-display text-4xl md:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight`. `as` defaults to `h2`. `invert` switches the text to `text-base` for ink backgrounds. The label is a `<p>`.
   - `arrow-button.tsx`: the 44px round `bg-brand` arrow button. Props are a union:
     - `{ href: string; label: string }`: renders a `next/link` with `aria-label={label}`
     - `{ onClick: () => void; label: string; type?: "button" }`: renders a `<button>` (client component needed only for this form: split it into `arrow-button.tsx` and a `"use client"` `arrow-button-action.tsx` so the link form stays server-rendered)
     - `{ decorative: true }`: renders an `aria-hidden` `<span>`, for use inside a card that is already a link.
     - Shared prop `direction?: "right" | "left"` (default `"right"`) picks `ArrowRight` or `ArrowLeft`, at `size-5` in ink. Hover nudge is `group-hover:translate-x-1` with `transition-transform motion-reduce:transition-none`. Its focus ring is `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`.
   - `dot-grid.tsx` (server): the decorative dot pattern. Props `{ cols?: number; rows?: number; className?: string }` (defaults 6 and 6, maximum 10 each). It renders one `<svg aria-hidden="true" focusable="false">` with explicit circles (radius 2, 24px spacing) in `fill-copy-subtle/40`. The caller positions it with `className`.
   - `text-link.tsx` (server): the "READ MORE →" link. Props `{ href: string; children: ReactNode }`. `font-display font-bold uppercase text-copy` with a trailing `ArrowRight` at `size-4`, which nudges right on hover. It uses `next/link` for `/` and `#` hrefs, and meets the 44px tap target with `min-h-11 inline-flex items-center`.

5. Development gallery: edit `app/dev/page.tsx`
   - Add a "UI patterns" block that shows `SectionHeading` (both `align` values, and one `invert` on a `bg-ink` panel), the three `ArrowButton` forms with both directions, a `DotGrid`, a `TextLink` and a `PillCta`. Use generic UI text ("Section label", "Section heading"), never company copy.

6. Docs
   - Edit `context/ui-context.md` → Signature Patterns to name the components: `PillCta`, `TextLink`, `ArrowButton`, `DotGrid`, `SectionHeading`.
   - Edit `context/architecture-context.md` → System Boundaries to add `app/dev/` (development-only preview, 404 in production) and `components/home/` (home sections and the shell list).

## UI Details

- Tokens only, per `ui-context.md`. Section spacing is `py-20 md:py-28`, content width `max-w-7xl mx-auto px-5 md:px-8`.
- Tap targets are at least 44px. Focus rings follow `ui-context.md` (`outline-brand` on ink).
- `SectionHeading` and the motion primitives it uses handle reduced motion. Add no motion of your own.

## Scope Limits

- Don't write any real section content, copy, images or project data on `/` (specs 08–12).
- Don't add the hero, the `<h1>`, a slider or Embla (spec 08).
- Don't change the header, footer, contact bar, or any file in `components/motion/`.
- Don't add section anchors to the navigation.
- Don't create `/work`, `/about` or `/contact`.
- Don't add a color, a dependency, or a second pill CTA. Reuse `PillCta` from spec 05.
- Don't link to `/dev`, and don't let it render in production.
- Don't invent text: placeholders and gallery labels are UI strings only.

## Notes

- Read `context/ui-context.md` (Signature Patterns, Layout Patterns, Motion) and `context/roadmap.md` (Phase 2) first.
- Until spec 08 lands, `/` has no `<h1>`. That is expected, so note it in the tracker.
- The covers and videos checks from specs 03 and 04 now live at `/dev`.
- Update `context/progress-tracker.md` when done and tick 07.

## Check When Done

- In development, `/` shows ten dashed placeholders in the order of the table, with the right titles and spec numbers, and each anchor works (for example `/#current-work` scrolls to its section and isn't hidden under the header).
- After `npm run build && npm start`, `/` contains the ten `<section id="…">` elements, no placeholder text, and no `TODO`. `curl -s -o /dev/null -w "%{http_code}" localhost:3000/dev` prints `404`.
- In development, `/dev` still shows the swatches, covers, videos and motion demo, plus the new UI patterns block.
- Every `ArrowButton` form has an accessible name or is `aria-hidden`. The link form renders server-side (no `"use client"` in `arrow-button.tsx`).
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
