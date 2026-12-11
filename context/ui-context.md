# UI Context

## Theme

Light only. Bold, precise, constructive. The look is lots of white space, heavy uppercase Montserrat headings, orange (brand) used as a solid block (never as thin text), and photography as the hero.

All colors are declared once in `app/globals.css` inside `@theme` (Tailwind v4) and used only through the utilities below. Hardcoded hex values, arbitrary color values (`bg-[#…]`) and Tailwind palette classes (`bg-yellow-400`, `text-gray-600`, …) are not allowed.

| Role | CSS variable | Value | Utilities | Rule |
| --- | --- | --- | --- | --- |
| Brand | `--color-brand` | `#D66C17` | `bg-brand`, `border-brand`, `fill-brand` | Fills, CTAs, highlight blocks, arrow buttons. **Never text on white** (3.5:1, fails AA at body size). Text and icons on brand use `text-on-brand`, never ink or white |
| On brand | `--color-on-brand` | `#2B1405` | `text-on-brand` | Text and icons on `bg-brand` fills (pills, arrow buttons, wordmark, badges). Warm deep brown, 5.0:1 on brand (passes AA). Softer than pure ink, which felt harsh on orange (6.0:1). Never on white or surface |
| Ink | `--color-ink` | `#000000` | `text-ink`, `bg-ink`, `border-ink` | Headings, body headings, copyright bar, focus ring (text on brand uses On brand) |
| Copy | `--color-copy` | `#5C5C5C` | `text-copy` | Body text (6.7:1 on white, passes AA) |
| Copy subtle | `--color-copy-subtle` | `#969696` | `text-copy-subtle`, `bg-copy-subtle` | Text 18px+ or decorative only (dot grid, captions ≥18px). Fails AA at body size |
| Surface | `--color-surface` | `#F2F2F2` | `bg-surface` | Section bands, stat tiles, footer, image placeholders |
| Base | `--color-base` | `#FFFFFF` | `bg-base`, `text-base` | Page background, text on ink or photos |

A feature spec may never introduce a color that is not in this table. Add it here first. Overlays on photos use `bg-ink/40` to `bg-ink/70` (opacity modifiers on tokens are allowed).

## Typography

| Role | Font | CSS variable | Utility | Usage |
| --- | --- | --- | --- | --- |
| Display | Montserrat (700, 800) | `--font-display` | `font-display` | Headings, labels, nav, buttons. Uppercase, `tracking-tight` |
| Body | Poppins (400, 500) | `--font-sans` | `font-sans` (default) | Paragraphs, meta, captions |

Both fonts load with `next/font/google` in `app/layout.tsx` (`display: "swap"`, Latin subset) and are exposed as the CSS variables above.

Heading pattern (from the template): a small label line (`font-display text-xl md:text-2xl font-medium uppercase`), then the big heading below it (`font-display text-4xl md:text-6xl font-extrabold uppercase leading-[0.95]`). For example: "PROJECTS" / "CURRENT WORK". This is implemented once in `components/ui/section-heading.tsx`.

Type scale: hero `text-5xl md:text-7xl lg:text-8xl`, section `text-4xl md:text-6xl`, card title `text-xl md:text-2xl`, body `text-base md:text-lg leading-relaxed`.

## Border Radius

| Context | Class |
| --- | --- |
| Buttons and pills | `rounded-full` |
| Cards and floating panels | `rounded-2xl` |
| Gallery images | `rounded-xl` |
| Full-bleed hero and mosaic images | `rounded-none` |

## Signature Patterns (reproduce, don't copy content)

- **Pill CTA** (`PillCta`): `bg-brand text-on-brand rounded-full px-7 py-3.5 font-display font-bold uppercase` with an `ArrowRight` icon and a soft brand glow shadow (`shadow-[0_8px_24px_-6px_var(--color-brand)]`).
- **Text link CTA** (`TextLink`): `font-display font-bold uppercase text-copy` with an arrow, for example "READ MORE →".
- **Round arrow button** (`ArrowButton`): a 44px `bg-brand rounded-full` with `ArrowRight` in `text-on-brand`, sitting on card corners.
- **Floating card:** `rounded-2xl bg-base shadow-xl` that overlaps an image edge.
- **Dot grid** (`DotGrid`): a decorative SVG pattern of `fill-copy-subtle/40` dots, placed behind headings and image corners. `aria-hidden`.
- **Section heading** (`SectionHeading`): the label line above a masked-reveal heading, with `align` and `invert` options.
- **Highlight block:** a solid `bg-brand` square behind a big numeral ("25+").
- **Stat tiles:** as in the template, small square tiles with gaps between them, alternating `bg-surface` and `bg-brand`. A big Montserrat number and an uppercase label start inside the square and run past its right edge onto white, so the text is `text-ink` on both fills (ink on brand is 6.0:1).
- **Mosaic:** an edge-to-edge grid of images with no gaps, of varied spans.
- **Footer:** a `bg-surface` band with contact columns and a pill CTA overlapping its top edge, plus an `bg-ink text-base` copyright bar.

The design templates belong to another company's concept. **Never use its name, logo, crane imagery, copy or photos.** Use only Prolinks content and media.

## Motion

All motion uses Motion (`motion/react`) primitives in `components/motion/`. `MotionProvider` is the entry point (`MotionConfig`, `LazyMotion` with `domMax`, then `SmoothScroll`). Components use `m.*` from `motion/react-m`, never `motion.*`. Easing is `[0.22, 1, 0.36, 1]` (expo-out). Durations: 0.6–0.9s for reveals, 0.2–0.3s for hovers.

| Effect | Where | Primitive |
| --- | --- | --- |
| Word-mask headline reveal (words slide up from a mask, 0.08s stagger) | Hero, section headings | `Reveal variant="mask"` |
| Fade-up on enter (y 24px → 0, once) | Paragraphs, cards | `Reveal` |
| Clip-path image reveal (`inset(0 0 100% 0)` → `inset(0)`) plus a 1.1 → 1 scale | Section images | `ImageReveal` |
| Hero parallax (image drifts inside a clipped wrapper) | Home hero, project hero | `Parallax` |
| Count-up numbers when in view | Stat tiles | `Counter` |
| Card hover: lift by 4px, image scales to 1.04, arrow nudges 4px | Project cards | CSS transitions (no JS) |
| Filter reflow | `/work` grid | `LayoutGroup` + `layout` + `AnimatePresence` |
| Lightbox open | Galleries | fade and scale (`starting:` styles on a native `<dialog>`); no shared `layoutId`, which does not combine reliably with a top-layer dialog, a swiping carousel and the crop-to-contain change |
| Smooth scroll | Whole site | `SmoothScroll` (Lenis) |

**Reduced motion:** when `useReducedMotion()` is true, or under the `prefers-reduced-motion` media query:
- every primitive renders its final state with no transition
- Lenis is not started
- parallax is off
- counters show their final value.

## Layout Patterns

- Content max width is `max-w-7xl mx-auto px-5 md:px-8`. Full-bleed sections break out for mosaics and heroes.
- Section spacing is `py-20 md:py-28`.
- Header: a logo on the left and nav on the right (Home, Work, About, Contact), plus a desktop "Call" pill. On mobile it is a hamburger that opens a full-screen ink menu. The header becomes sticky with a blur on scroll.
- Mobile contact bar: a fixed bottom bar below `md` with Call, WhatsApp and Email. Each tap target is at least 44px tall.
- Floating WhatsApp button: fixed bottom-right from `md` up, 56px, `bg-brand`.

## Icons

lucide-react, stroke 2. Sizes: `size-4` inline and meta, `size-5` buttons, `size-6` feature icons inside a 56px `bg-brand rounded-full` circle. Use `Phone`, `Mail`, `MapPin`, `Calendar`, `Building2`, `ArrowRight`, `ArrowLeft`, `ChevronLeft`, `ChevronRight`, `X`, `Menu`, `Play`. lucide has no WhatsApp glyph, so the WhatsApp mark is a local SVG component at `components/ui/whatsapp-icon.tsx`.

## Images

- Always rendered through `components/ui/media-image.tsx`, which reads `content/media.generated.json` via `lib/media.ts` and outputs `<img srcset sizes>` with `blurDataURL` as the background, plus `loading="lazy"` (except LCP images, which use `fetchpriority="high"`).
- Every image has meaningful `alt` text from curation. Decorative images use `alt=""`.

## Accessibility

- A visible focus ring: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`. On ink backgrounds, use `outline-brand`.
- Minimum tap target is 44×44px. Carousels and the lightbox are keyboard-operable (arrows and Esc) and labelled.
- One `h1` per page. Landmarks: `header`, `main`, `footer`, `nav`. There is a "Skip to content" link.
