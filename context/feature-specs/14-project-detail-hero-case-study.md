Build `/work/[slug]` for all 11 projects:
- a hero with a photo slider that bleeds to the left edge
- the project title, back link, meta and role chips
- the case-study copy, taken from the four PDF sections

Galleries and the lightbox are spec 15. Video, related work and the CTA band are spec 16.

## What to Install

- All required packages are already installed.

## Implementation

1. Media helpers: `lib/project-media.ts`
   - `getHeroSlides(slug: ProjectSlug): GeneratedMedia[]`: the project's cover first, then its `hero` images (in `order`), skipping any whose `name` is in `HOME_ONLY_MEDIA = ["hero-cutout"]` (the transparent cut-out made for the home hero) and any duplicate of the cover. Cap at 6. Always returns at least the cover.
   - `getCaseStudyImage(slug): GeneratedMedia | undefined`: the first `design` image, otherwise the first `progress` image, otherwise `undefined`.

2. Carousel variant: edit `components/ui/carousel.tsx`
   - Add an optional `variant?: "overlay" | "brand"`, default `"overlay"`. The current look must not change.
   - `"brand"`: no chevrons at the sides and no dots. Instead, two 44px round `bg-brand text-ink` buttons (`ChevronLeft`, `ChevronRight`, `size-5`, same labels, handlers and focus rule as now) side by side at `absolute bottom-4 right-4`, as in the template. This keeps the controls readable on any photo.
   - Controls stay hidden when `controls` is false or there is one slide.

3. Hero: `components/work/project-hero.tsx` (server)
   - Props: `{ project: Project }`. `<section aria-labelledby="project-title" className="overflow-x-clip pb-12 md:pb-20">`. From `md`, a 12-column grid: slider in 7 columns, bleeding to the left viewport edge (`md:-ml-[max(2rem,calc((100vw-80rem)/2+2rem))]`), text in 5 columns with `px-5 md:px-8`, vertically centered. Below `md`: slider, then text.
   - Slider: `Carousel variant="brand" label="Project photos"`, one slide per `getHeroSlides(project.slug)`. Each slide is `relative aspect-[4/3] md:aspect-auto md:h-[min(72vh,620px)]` with `MediaImage` (`size-full object-cover`, `sizes="(min-width:768px) 58vw, 100vw"`). **The first slide's image has `priority`** (it is the LCP image); the rest are lazy. Never use `ImageReveal` or any hiding animation on it.
   - Text, in order:
     1. Back link: `next/link` to `/work`, `ChevronLeft` + "Back", `font-display font-bold uppercase text-copy`, 44px tall.
     2. `<h1 id="project-title">`: `Reveal variant="mask" as="h1" immediate`, `text={project.title}`, `font-display text-3xl md:text-4xl xl:text-5xl font-extrabold uppercase leading-[0.95] tracking-tight`.
     3. Subtitle: `project.subtitle` in `font-display font-bold uppercase tracking-[0.12em] text-copy` (omit if `isTodo`).
     4. Meta list (`<ul>`, `size-5` icons, `text-ink`), each line only when it has a value:
        - `MapPin` + `project.location` (omit if `isTodo`)
        - `Building2` + the sector (`capitalize`)
        - `Calendar` + `` `${year} – Present` `` for `ongoing`, `` `Completed ${year}` `` for `completed`, only when `year !== null`
        - `Landmark` + `project.funding` when present (confirm the icon name exists in the installed lucide-react; use the nearest if not)
     5. Role chips: `project.roles` as `<ul>` chips (`rounded-full bg-surface px-4 py-2 font-display text-sm font-bold uppercase`). Omit the list when `isTodo(project.roles)`.
   - A `DotGrid` (`aria-hidden`) behind the text column's top right, as in the template. No share or like buttons.

4. Case study: `components/work/case-study.tsx` (server)
   - Props: `{ project: Project; image?: GeneratedMedia }`. The four blocks, in this order, with these headings (the PDF headings, as UI labels): "Location and Project Type" → `overview`, "Prolinks’ Role and Scope of Work" → `scope`, "The Brief or Challenge" → `brief`, "Design and Construction Process" → `process`. A block is omitted when `isTodo(value)`. **If all four are omitted, return `null`** (no heading, no empty section).
   - `<section aria-labelledby="case-study-heading" className="py-12 md:py-20">` in `max-w-7xl mx-auto px-5 md:px-8`. `SectionHeading` with label "Project" and heading "Case study" (`id="case-study-heading"`).
   - From `lg`, 12 columns: the blocks in 7 columns, stacked; the image (if given) in 5 columns, `lg:sticky lg:top-28 self-start`, `aspect-[4/5] rounded-xl overflow-hidden` with `MediaImage` (`size-full object-cover`, `sizes="(min-width:1024px) 40vw, 100vw"`) inside `ImageReveal`. Without an image, the text column is `max-w-3xl`. Below `lg`: blocks, then image.
   - Each block: the heading as an `<h3>` (`font-display text-xl font-extrabold uppercase text-ink`) and the copy as a `<p>` (`text-copy text-base md:text-lg leading-relaxed`) inside `Reveal`. Copy is rendered exactly as in `content/projects.ts`.

5. Page: `app/work/[slug]/page.tsx` (server)
   - `export const dynamicParams = false;` and `generateStaticParams()` returning the 11 slugs from `getProjects()`. `params` is a `Promise` in this Next version: `await` it (check the docs for the installed version). If `getProject(slug)` is undefined, call `notFound()`.
   - Render `<ProjectHero project={project} />` and `<CaseStudy project={project} image={getCaseStudyImage(project.slug)} />`.
   - No `generateMetadata` yet (spec 21).

## UI Details

- Tokens only. Reserve the slider's height so nothing shifts when images load. 44px tap targets, focus rings per `ui-context.md` (`outline-brand` on photos).
- Reduced motion: handled by the primitives and Carousel (slides jump).
- No horizontal scroll at 375px, including the left bleed.

## Scope Limits

- Don't build the design gallery, the "Process of construction" grid or the lightbox (spec 15).
- Don't build the video player, related work or a CTA band (spec 16).
- Don't add previous/next project navigation, share or like buttons, or a client name (no client data exists).
- Don't change any project copy, `status`, `year` or `funding`, and don't render `"TODO"` anywhere.
- Don't use `generateMetadata`, `searchParams`, `headers()` or `cookies()`.
- Don't change the home page, `/work`, `ProjectCard`, the header, footer or motion primitives. The only edit to the carousel is the `variant` prop.
- Don't add a dependency or a color.

## Notes

- Read `context/source/Prolinks_Project_Portfolio.pdf` for the headings, `context/ui-context.md` and the spec log findings (13 → 14, 06 → 08/14) first.
- Weak media: `hallmark-university` (hero 1024px) and `westgate-mall` (hero 640px) will look soft in a large slider. Record how they look in the tracker so the owner can supply originals.
- Spec 15 must not repeat the case-study image: its gallery skips `getCaseStudyImage(slug)`.
- Update `context/progress-tracker.md` when done and tick 14.

## Check When Done

- `npm run build` lists `/work/[slug]` as statically generated with 11 paths. `/work/nope` returns 404.
- Every project page has exactly one `<h1>` equal to the project title, a "Back" link to `/work`, and a slider whose slides are the cover plus heroes. `sidi-ayokas-place` has 5 slides and none uses `hero-cutout` (check the HTML).
- The first slide image is the only `fetchpriority="high"` image on the page and has no `data-reveal` ancestor.
- `wings-of-shelter`: four case-study blocks whose text equals `content/projects.ts`. `mr-biggs-akobo`: no case-study section, no role chips and no subtitle, and the page has no `TODO` text.
- Meta: Casa Victoria shows "2026 – Present", Bells Chemical Laboratory "Completed 2024", FedPoly and UNILORIN "TETFund", Hallmark "Private development", and Wings of Shelter has no date or funding line.
- Slider: the brand buttons switch slides, wrap around, work with the keyboard and swipe. The hero carousel on the home page looks unchanged.
- Cards on `/work`, the home slider, current work and previous work all open real pages.
- At 375px the order is slider, back link, title, meta, chips, case study, with no horizontal scroll. With reduced motion, nothing animates.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
