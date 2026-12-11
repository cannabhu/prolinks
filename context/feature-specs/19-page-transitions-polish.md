Add the final motion polish with React's `<ViewTransition>` (built into Next 16, no animation library):
- directional page transitions with an anchored header
- a shared-element morph from a `/work` card to the project hero
- a header that shows a border and shadow once scrolled
- a few consistent hover and press refinements

Everything is reversible and respects reduced motion. Total transition time stays at or below 400ms.

## What to Install

- All required packages are already installed. `<ViewTransition>` comes from `react` and needs no `next.config.ts` flag in this version (read `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md` first).

## Implementation

1. Transition CSS: edit `app/globals.css` (after the existing base layer, outside `@theme`)
   - Anchor the header: `::view-transition-group(site-header) { animation: none; z-index: 100; }`, `::view-transition-old(site-header) { display: none; }`, `::view-transition-new(site-header) { animation: none; }`.
   - Let clicks through: `::view-transition { pointer-events: none; }`.
   - Directional slides, using opacity and `translate` only (no `filter`): classes `nav-forward` and `nav-back` for `::view-transition-old(...)` and `::view-transition-new(...)` with a 60px offset (forward moves old content left and new content in from the right; back is the reverse), 150ms fade-out and 210ms fade-in delayed by 150ms, 400ms slide, easing `cubic-bezier(0.22, 1, 0.36, 1)`. Keyframes `vt-fade` and `vt-slide`. Follow the guide's Step 3 CSS.
   - A `page-fade` class for untyped navigations: old fades out in 150ms, new fades in over 210ms after 150ms. No movement.
   - A `morph` class: `::view-transition-group(.morph) { animation-duration: 400ms; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }`.
   - Reduced motion, inside `@media (prefers-reduced-motion: reduce)`: `::view-transition-old(*), ::view-transition-new(*), ::view-transition-group(*) { animation-duration: 0s !important; animation-delay: 0s !important; }`.

2. Page wrapper: `components/motion/page-transition.tsx` (no `"use client"`)
   - `export function PageTransition({ children })` returns `<ViewTransition enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" }} exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" }} default="none">{children}</ViewTransition>`.
   - If the installed `@types/react` doesn't export `ViewTransition`, add the smallest type augmentation in `types/react-view-transition.d.ts` and record it in the tracker.

3. Wrap the pages: edit `app/page.tsx`, `app/work/page.tsx`, `app/work/[slug]/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`
   - Wrap each page's returned content in `<PageTransition>`. **Don't put it in `app/layout.tsx`**: layouts persist across navigations, so enter and exit never fire there. Change nothing else in the pages.

4. Mark navigation direction: add `transitionTypes` to these `next/link` links and change nothing else in the files
   - `["nav-forward"]` for links that go deeper into a project: `components/work/project-card.tsx` (the card link), `components/home/featured-slide.tsx`, `components/home/current-work-card.tsx`, and the tile links in `components/home/previous-work.tsx`.
   - `["nav-back"]` for the project hero's "Back" link in `components/work/project-hero.tsx`.
   - Every other link stays untyped and gets the soft `page-fade`. Browser back and forward buttons carry no type, so they get the fade (acceptable).

5. Shared-element morph (card to hero): edit `components/work/project-card.tsx` and `components/work/project-hero.tsx`
   - In `ProjectCard`, wrap the `relative aspect-[4/3] overflow-hidden rounded-xl` image container in `<ViewTransition name={`project-image-${project.slug}`} share="morph" default="none">`.
   - In `ProjectHero`, wrap the **first** slide's element (the cover slide) in `<ViewTransition name={`project-image-${project.slug}`} share="morph" default="none">`.
   - Names must be unique on a page. Use the morph **only** in these two places: the home page shows the same project in several sections, so no morph there. Related-work cards on a project page are `ProjectCard`s of other projects, so their names don't clash with the current project's hero.
   - **Fallback:** if the morph flickers, logs duplicate-name warnings, or clips the image badly, remove step 5 entirely, keep the rest, and record why in the tracker.

6. Header scroll state: create `components/layout/header-shell.tsx` (client) and edit `components/layout/site-header.tsx`
   - `HeaderShell` renders the `<header>` (same classes as today: `sticky top-0 z-40 bg-base/90 backdrop-blur`) with `style={{ viewTransitionName: "site-header" }}`, takes `children`, and adds `border-b border-surface shadow-sm` when scrolled and `border-b border-transparent` when not, with `transition-[border-color,box-shadow] duration-300 motion-reduce:transition-none`.
   - Read the scroll state with `useSyncExternalStore` (subscribe to `window` `scroll` with `{ passive: true }`, snapshot `window.scrollY > 8`, server snapshot `false`), so there is no state set inside an effect and it re-renders only when the boolean changes.
   - **No height or padding change**: the header's size must stay constant so scrolling causes no layout shift. `SiteHeader` stays a server component and passes its existing contents as children.

7. Hover and press refinements (CSS classes only, each with a `motion-reduce:` reset)
   - `components/layout/nav-links.tsx`: inactive links get an underline that slides in on hover (`bg-brand` bar, `origin-left scale-x-0 group-hover:scale-x-100 transition-transform`); the active link keeps its permanent underline.
   - `components/layout/site-footer.tsx`: the Explore links get `transition-colors hover:text-ink`.
   - `components/ui/pill-cta.tsx`: add `active:translate-y-0 active:shadow-none` so a press feels physical. Keep the existing hover lift.
   - Don't change anything else, and don't add effects to elements that don't have one today.

## UI Details

- Tokens only. Focus rings stay as they are. Hover effects apply only with a pointer (Tailwind's `hover:` already does this).
- Reduced motion: transitions have no duration (step 1), and the header and hover classes carry `motion-reduce:` resets.

## Scope Limits

- Don't add `AnimatePresence`, a page wrapper in the layout, a route-level animation library, or `document.startViewTransition` calls.
- Don't add a loading splash, a progress bar, a custom cursor, or hide-on-scroll for the header.
- Don't name any element for a view transition other than the header, the `/work` card image and the project hero cover.
- Don't change routes, content, the LCP image handling, or the motion primitives. Hard page loads must behave exactly as before (transitions run only on client navigations).
- Don't change colors or add dependencies.

## Notes

- Read the View Transitions guide in the installed Next docs (Steps 1–3 and "Respecting reduced motion") and the spec log findings (13 → 14, 18 → 19/20) first.
- Spec 20 measures performance. Record in the tracker which transitions were kept, which were dropped, and why.
- Update `context/progress-tracker.md` when done and tick 19.

## Check When Done

- In Chrome, in a production build: clicking a project card from `/work` slides the page left with the header staying put, and the card image morphs into the hero. The project's "Back" link slides the page right. Header nav links (Home, Work, About, Contact) crossfade. Clicking a related-work card on a project page works the same way.
- The browser console has no duplicate `view-transition-name` warnings on any page (check `/`, `/work`, `/work/sidi-ayokas-place`).
- Scrolling more than 8px shows the header's border and shadow, and returning to the top removes them. The header's height never changes, and there is no layout shift (Lighthouse CLS 0).
- Clicks made during a transition still work. The mobile menu opens, and a menu link navigates and closes the menu, with the transition running.
- Scroll resets to the top after each navigation and Lenis doesn't jump. If it does, add `useLenis` plus `usePathname` to call `lenis.scrollTo(0, { immediate: true })` on route change, and record it.
- With `prefers-reduced-motion: reduce`: no slide, fade or morph runs, the header has no transition and hover lifts are off.
- A hard load of `/`, `/work` and a project page has the same Lighthouse LCP as before this spec (note both numbers in the tracker). In a browser without View Transitions support, navigation works normally.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing, and `grep -rn "AnimatePresence" components/motion app` finds nothing new.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
