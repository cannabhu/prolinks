Replace the `hero` placeholder on `/` with the real hero:
- a full-bleed image with parallax
- the page's `<h1>` and strapline
- a "View our work" pill
- a floating slider of featured projects

The slider is built on a reusable `Carousel` (Embla) that spec 14 reuses. This spec adds no other home section.

## What to Install

- `embla-carousel-react` (v8). No Embla plugins: no autoplay.

## Implementation

1. Hero content: `content/home.ts`
   - Export `homeContent = { heroImage: { slug: "sidi-ayokas-place", name: "street-corner-view" } } as const`. The hero image is an explicit choice, not "the first featured project": the first featured project (`hallmark-university`) only has 1024px sources. The owner can swap this one line.
   - Edit `lib/media.ts`: add `getMediaByName(slug: ProjectSlug, name: string): GeneratedMedia`, which throws a clear error if the entry is missing, so a bad reference fails the build.

2. Carousel: `components/ui/carousel.tsx` (client)
   - Props: `{ children: ReactNode[]; label: string; className?: string; slideClassName?: string; controls?: boolean }` (default `controls: true`).
   - Use `useEmblaCarousel({ loop: true, align: "center" })`. Render a `role="region" aria-roledescription="carousel" aria-label={label}` wrapper, an `overflow-hidden` viewport, a `flex` container, and each child in a `min-w-0 shrink-0 grow-0 basis-full` slide with `role="group" aria-roledescription="slide" aria-label="N of M"`.
   - Controls: previous and next with `ArrowButton` (the `onClick` form, `direction="left"` / `"right"`, labels "Previous slide" / "Next slide"), absolutely positioned at the vertical middle on each side inside the card. Below or inside the bottom edge, dots: one `<button>` per slide with `aria-label="Go to slide N"` and `aria-current` on the selected one. Each dot has a 44px tap area around a 8px visible dot (`bg-base` selected, `bg-base/50` otherwise).
   - Keyboard: ArrowLeft and ArrowRight on the region call previous and next. Keep Embla's default focus watching so tabbing to an off-screen slide's link scrolls it into view.
   - Reduced motion: use `usePrefersReducedMotion` from `components/motion/` and call `scrollPrev(true)`, `scrollNext(true)` and `scrollTo(i, true)` (jump) when it is true.
   - Keep selection state in React (`useState` + Embla's `select` and `reInit` events, cleaned up on unmount).

3. Featured slide: `components/home/featured-slide.tsx` (server)
   - Props: `{ project: Project }`. The whole slide is one `next/link` to `/work/${project.slug}` (`group relative block aspect-[4/3] md:aspect-[16/9] overflow-hidden`).
   - Background: `MediaImage` with `getCover(project.slug)`, `className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"`, `sizes="(min-width:768px) 46rem, 100vw"`.
   - A gradient `bg-gradient-to-t from-ink/80 via-ink/40 to-ink/20` overlays the image so white text meets contrast over any photo.
   - Text, bottom-left: sector (`font-display text-xl font-medium uppercase text-base`), title (`font-display text-2xl md:text-4xl font-extrabold uppercase leading-[0.95] text-base`) and location (`text-base text-base/80`, normal case). A decorative `ArrowButton` sits bottom-right. All text comes from `content/projects.ts`; the sector label is the `sector` value styled with `uppercase`.

4. Hero: `components/home/hero.tsx` (server)
   - Render `<section id="hero" aria-label="Introduction" className="relative scroll-mt-16 md:scroll-mt-20 overflow-x-clip pb-20 md:pb-28">`.
   - Layout from `md`: a two-column grid. The left column is the image, running edge to edge from the left side of the viewport (no container padding). The right column holds the text, with `px-5 md:px-12` and vertical centering. Below `md`: image, then text, then slider, stacked.
   - Image: `Parallax` (`className="h-[52vh] md:h-[min(80vh,720px)]"`) containing `MediaImage` for `getMediaByName(...homeContent.heroImage)` with `priority`, `sizes="(min-width:768px) 50vw, 100vw"` and `className="size-full object-cover"`. **This is the LCP image: never wrap it in `ImageReveal` or any opacity or clip-path animation.**
   - Text: `getCompany()`.
     - The page `<h1>`: `Reveal variant="mask" as="h1" immediate` with `text={company.tagline}`, `font-display text-4xl sm:text-5xl xl:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight`.
     - A strapline paragraph: `Reveal as="p" immediate delay={0.3}` with `company.strapline`, `font-display text-lg md:text-xl font-bold uppercase tracking-[0.18em] text-copy`.
     - `PillCta href="/work"` with the UI label "View our work".
   - `DotGrid` decorations (`aria-hidden`): one behind the top right of the text column, one at the bottom right of the slider, positioned absolutely and not covering any interactive element.
   - Slider: below the image and text, centered (`mx-auto relative z-10 max-w-3xl px-5 -mt-16 md:-mt-40`), a `rounded-2xl bg-base shadow-xl overflow-hidden` card holding `Carousel label="Featured projects"` with one `FeaturedSlide` per project from `getFeaturedProjects()`.

5. Home page: edit `app/page.tsx`
   - Keep mapping `homeSections` in order. Add a lookup `const implemented: Record<string, ReactNode> = { hero: <Hero /> }` and render `implemented[section.id] ?? <SectionPlaceholder … />`. Later specs add their sections to this lookup. Leave `homeSections` untouched.

## UI Details

- Tokens only. Tap targets at least 44px. Focus rings per `ui-context.md` (on the image-overlay controls use `outline-brand`).
- No horizontal scroll at 375px. Reserve the hero image and slide heights with fixed heights or `aspect-*`, so nothing shifts when images load.

## Scope Limits

- Don't build capabilities, about, sectors, work or any other section (specs 09–12).
- Don't add autoplay, a video background, or any Embla plugin.
- Don't use `ImageReveal` (or any hiding animation) on the hero image.
- Don't write copy: the headline is `company.tagline`, the strapline is `company.strapline`, and everything else is a UI label or project content.
- Don't change the header, footer, motion primitives, `homeSections`, or the media pipelines.
- Don't create `/work` or `/work/[slug]`. The slide links 404 until specs 13–14.
- Don't add a dependency beyond `embla-carousel-react`.

## Notes

- Read `context/ui-context.md` (Signature Patterns, Motion) and the LCP finding in the spec log's findings before starting.
- Check the Embla docs for the installed version (`useEmblaCarousel` options and events) before coding.
- Hero image quality: the owner may want a different photo. Record in the tracker which image is used and its size.
- Update `context/progress-tracker.md` when done and tick 08.

## Check When Done

- `/` shows the hero in place of the first placeholder, with the other nine placeholders after it. There is exactly one `<h1>`, and it holds the company tagline.
- The hero image is the only `fetchpriority="high"` image, is not `loading="lazy"`, and has no `data-reveal` on it or any ancestor (`curl -s localhost:3000 | grep -o '<img[^>]*fetchpriority="high"'` prints one match).
- Slider: 5 slides labelled "1 of 5" to "5 of 5". Previous and next wrap around, dots jump and mark the current slide, touch swipe works, and ArrowLeft/Right work with focus inside it. Each slide links to `/work/<slug>`.
- Reduced motion: the parallax doesn't move and slides change instantly.
- At 375px: order is image, `<h1>`, strapline, CTA, slider. No horizontal scroll and no layout shift while loading (Lighthouse CLS 0 on `/`).
- With JavaScript disabled: the `<h1>`, strapline, CTA and first slide are visible.
- `getMediaByName("sidi-ayokas-place", "nope")` throws.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
