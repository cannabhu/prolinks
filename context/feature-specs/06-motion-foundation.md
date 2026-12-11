Install Motion and Lenis, and build the shared animation primitives in `components/motion/`:
- smooth scroll
- `Reveal`
- `ImageReveal`
- `Parallax`
- `Counter`

All of them handle reduced motion. A temporary demo on `/` shows them working. This spec adds no section or page content.

## What to Install

- `motion` (import from `motion/react`, `motion/react-m` and `motion/react-client`; never `framer-motion`)
- `lenis` (React bindings from `lenis/react`)

## Implementation

1. Constants: `components/motion/constants.ts`
   - `EASE = [0.22, 1, 0.36, 1] as const`, `DURATION = { reveal: 0.8, image: 1, hover: 0.25 }`, `STAGGER = 0.08`. Values come from `ui-context.md` → Motion. Primitives import these and never inline numbers.

2. Provider: `components/motion/motion-provider.tsx` (client) and `components/motion/smooth-scroll.tsx` (client)
   - `MotionProvider` wraps its children in `MotionConfig reducedMotion="user"`, then `LazyMotion` with `features` loaded asynchronously (`() => import("./features").then((mod) => mod.default)`, where `components/motion/features.ts` default-exports `domMax`), then `SmoothScroll`. `domMax` is needed later for layout animations (spec 13) and shared-layout `layoutId` (spec 15). Use `strict` so any `motion.*` component (instead of `m.*`) throws in development.
   - `SmoothScroll` renders `<ReactLenis root options={{ lerp: 0.1, anchors: true, autoRaf: true }}>` around its children. When `useReducedMotion()` is true, render only `children`: Lenis must not start, so `<html>` never gets the `lenis` class. Import `lenis/dist/lenis.css` inside this file.
   - Check the Lenis and Motion docs for the installed versions before using an option name. Both may differ from your training data.

3. `Reveal`: `components/motion/reveal.tsx` (client)
   - Props are a union on `variant`:
     - `"fade-up"` (default): `{ as?: "div" | "p" | "li" | "section" | "span"; children: ReactNode }`. The element fades from opacity 0 and `y: 24` to 0 when it enters view (`whileInView`, `viewport={{ once: true, margin: "-10% 0px" }}`).
     - `"mask"`: `{ as?: "h1" | "h2" | "h3" | "p"; text: string }`. The string is split into words. Each word sits in an `inline-block overflow-hidden` wrapper (add a small bottom padding with an equal negative margin so descenders aren't clipped), and the word slides up from `y: 110%` with a `STAGGER` delay per word. Words, not true lines, so it stays correct when text re-wraps at different widths. Don't use `SplitText`-style libraries.
   - Shared props: `delay?: number`, `immediate?: boolean` (animate on mount instead of on view, for above-the-fold content), `className?`.
   - Every animated element gets `data-reveal`. Use `m.*` components from `motion/react-m`.
   - Under reduced motion, render the final state with no transition (a plain element, or `initial={false}`).

4. `ImageReveal`: `components/motion/image-reveal.tsx` (client)
   - A wrapper with `overflow-hidden` (the caller passes `className` for radius and aspect). On enter, the wrapper's `clipPath` goes from `inset(0 0 100% 0)` to `inset(0 0 0% 0)`, and the inner element scales from 1.1 to 1, with `DURATION.image` and `EASE`. `data-reveal` on both. Props: `children`, `className?`, `delay?`.
   - **Never wrap the LCP image** (the home hero image, spec 08, or a project hero, spec 14). A hidden or clipped element delays LCP. Those use `Parallax` only.

5. `Parallax`: `components/motion/parallax.tsx` (client)
   - Props: `children`, `className?`, `distance?: number` (percent, default 8). A relative `overflow-hidden` wrapper holds an inner `m.div` sized `h-[116%]`, with `y` mapped from `useScroll({ target, offset: ["start end", "end start"] })` through `useTransform` to `["-8%", "8%"]` scaled by `distance`. Animate `transform` only.
   - Under reduced motion, render the wrapper and children with no motion (and no `useScroll` subscription).

6. `Counter`: `components/motion/counter.tsx` (client)
   - Props: `value: number`, `prefix?`, `suffix?`, `duration?` (default 1.6), `format?: (n: number) => string` (default `String(Math.round(n))`), `className?`.
   - Server HTML contains the **final** value, so no-JS visitors and search engines see the real number. On the client, when not reduced, count up from 0 with `animate()` from `motion/react` the first time the element is in view (`useInView({ once: true })`), using `EASE`.
   - Use `tabular-nums`. Render the animated text with `aria-hidden="true"` next to an `sr-only` span holding the final value.
   - Under reduced motion, show the final value and never animate.

7. First-paint safety: edit `app/globals.css` and `app/layout.tsx`
   - In `globals.css`, inside the existing `prefers-reduced-motion: reduce` block, add: `[data-reveal] { opacity: 1 !important; transform: none !important; clip-path: none !important; }`. This fixes the pre-hydration frame for reduced-motion users, since the server can't know the preference.
   - In `app/layout.tsx`, add `<noscript><style>{"[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}"}</style></noscript>` inside `<head>`, so content is visible without JS.
   - Wrap the layout's body contents in `MotionProvider`. Keep the skip link, header, `main`, footer, bar and floating button exactly as they are.

8. Protect the mobile menu from Lenis: edit `components/layout/mobile-menu.tsx`
   - Add `data-lenis-prevent` to the `<dialog>` so wheel and touch scrolling inside it isn't hijacked. Change nothing else in that file. (The lightbox in spec 15 needs the same attribute.)

9. Demo (temporary, replaced in spec 07): edit `app/page.tsx`
   - Add a "Motion demo" block below the existing blocks, with:
     - a `Reveal variant="mask"` `h2`
     - two `Reveal` paragraphs
     - one `ImageReveal` containing a project cover (`getCover` + `MediaImage`)
     - one `Parallax` with another cover
     - a `Counter` with `value={getCompany().founded}`
     - a tall spacer so the page scrolls.
   - Text in the demo is UI labels (for example "Reveal demo"), not company copy. Other parts of the page stay unchanged.

10. Docs: edit `context/ui-context.md` → Motion
    - Rename the table's `Reveal variant="lines"` to `Reveal variant="mask"` and describe it as a word-mask reveal. Add `Parallax` as a primitive and `MotionProvider` as the entry point. Edit `architecture-context.md` → System Boundaries if it lists other motion names.

## Scope Limits

- Don't build any home, work, about or contact section. The primitives get used in specs 07+.
- Don't animate the header, footer, contact bar or the existing CSS transitions, and don't add a scroll-state header or page transitions (spec 19).
- Don't add layout animations, `AnimatePresence` or a lightbox (specs 13 and 15).
- Don't install GSAP, `framer-motion` or any other animation or scroll library.
- Don't import `motion.*` components. Use `m.*` under `LazyMotion`.
- Don't add a custom cursor or a scroll progress bar.
- Don't animate layout properties (width, height, top, left). Only `transform`, `opacity`, `clip-path` and `filter`.
- Don't invent facts in the demo. The only company value is `founded`.

## Notes

- Read `context/ui-context.md` (Motion), `context/code-standards.md` (Motion) and the invariants in `context/architecture-context.md` first.
- Check `node_modules/motion` and `node_modules/lenis` docs or types for the exact export names (`motion/react-m`, `lenis/react`, `ReactLenis`) before coding.
- Each primitive is a client leaf: pages and sections stay server components and pass children in.
- Update `context/progress-tracker.md` when done and tick 06.

## Check When Done

- `npm ls motion lenis` lists both, and `grep -rn "framer-motion\|from \"motion/react\"" components app` finds only the allowed hook and function imports (`useReducedMotion`, `useScroll`, `useTransform`, `useInView`, `animate`, `MotionConfig`, `LazyMotion`). No `motion.div` is used.
- On `/` in a real browser: the mask heading animates in once, the paragraphs fade up once and don't replay when you scroll back, the image reveals, the parallax image drifts, and the counter counts to 2001 when scrolled into view.
- Emulating `prefers-reduced-motion: reduce` (DevTools → Rendering) and reloading: all demo content shows its final state immediately, `<html>` has no `lenis` class, the parallax image doesn't move, and the counter shows 2001.
- With JavaScript disabled: all demo content is visible. `curl -s localhost:3000 | grep -c 'data-reveal'` is above 0, and the HTML contains the heading text and the final counter value.
- With motion allowed, `<html>` has the `lenis` class, wheel scrolling is smooth, and the skip link still moves focus to `#main`.
- On a narrow viewport, the mobile menu scrolls with wheel and touch while open (`data-lenis-prevent`), and closes as before.
- No hydration warnings in the browser console.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
