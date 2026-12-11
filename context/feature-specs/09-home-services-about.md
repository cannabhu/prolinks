Replace the `capabilities` and `about` placeholders on `/` with their real sections:
- five capability pillars from the About PDF
- the "25+ years" highlight block with a short about teaser, a "Read more" link to `/about`, and a photo that bleeds to the right edge

This spec adds `yearsOfExperience` to the company content. It builds no other home section and no `/about` page.

## What to Install

- All required packages are already installed.

## Implementation

1. Content: edit `types/content.ts`, `content/company.ts`, `content/home.ts`
   - `types/content.ts`: add `yearsOfExperience: z.number().int().positive()` to `CompanySchema`.
   - `content/company.ts`: add `yearsOfExperience: 25`, with a comment citing the PDF ("over 25 years of experience"). The "+" is shown in the UI. Don't compute it from `founded`.
   - `content/home.ts`: add `aboutImage: { slug: "sidi-ayokas-place", name: "upper-slab-reinforcement" }`, a construction photo (2048×1536) next to the existing `heroImage`. The owner can swap it. It resolves through `getMediaByName`.
   - Update `architecture-context.md` → Content Model to list `yearsOfExperience`.

2. Capability icons: `components/home/capability-icons.ts`
   - Export a `Record<string, LucideIcon>` keyed by the exact `company.capabilities` strings, plus a `capabilityIcon(name)` helper that falls back to `Building2`:

   | capability | icon |
   |---|---|
   | architectural design | `PencilRuler` |
   | project management | `ClipboardList` |
   | construction and supervision | `HardHat` |
   | turnkey project delivery | `KeyRound` |
   | BIM and digital design support | `Layers` |

   - Confirm each icon name exists in the installed lucide-react. If one is missing, pick the nearest and record it in the tracker.

3. Capabilities section: `components/home/capabilities.tsx` (server)
   - `<section id="capabilities" aria-labelledby="capabilities-heading" className="scroll-mt-16 md:scroll-mt-20 py-20 md:py-28">` with `max-w-7xl mx-auto px-5 md:px-8`.
   - Heading: `SectionHeading` with label "Services" and heading "Our capabilities" (UI labels, as in the template's pattern). Give the heading element `id="capabilities-heading"`, extending `SectionHeading` with an optional `id` prop if needed (a small change to `components/ui/section-heading.tsx` that keeps every existing use working).
   - Beside or below the heading, one lead paragraph: `company.whatWeDo[0]`, verbatim, in `text-copy` inside `Reveal`.
   - A `<ul>` of the five `company.capabilities`: 2 columns on mobile, 5 columns from `lg`. Each `<li>` holds a 56px `bg-brand rounded-full` circle with the icon (`size-6`, ink, `aria-hidden`) and the capability name in `font-display text-lg md:text-xl font-extrabold uppercase tracking-tight leading-tight`. The names come from content, are lowercase in the source, and are uppercased by CSS only.
   - **No descriptions and no links.** The PDF has no per-capability text, so the pillars are icon and name only, and nothing in them is clickable.
   - Each `<li>` is a `Reveal` (fade-up), delayed by `index * 0.08` seconds.

4. About teaser: `components/home/about-teaser.tsx` (server)
   - `<section id="about" aria-labelledby="about-heading" …>` with the same spacing. From `lg`, a 12-column grid: highlight block (3 columns), text (5), image (4, running to the right edge of the viewport). Below `lg`, stack them in that order.
   - Highlight block: a `bg-brand` square (about `size-40 md:size-44`) with `<Counter value={company.yearsOfExperience} suffix="+" />` in `font-display text-6xl md:text-7xl font-extrabold text-ink`, and the label "Years experience" under it (`font-display text-2xl font-extrabold uppercase`). Put a `DotGrid` (`aria-hidden`) behind its top-left corner, as in the template.
   - Text: `SectionHeading` with label "About us" and heading `company.name` (id `about-heading`), then `company.intro[0]` verbatim in a `Reveal`, then `TextLink href="/about"` with the label "Read more".
   - Image: `ImageReveal` containing `MediaImage` for `getMediaByName(...homeContent.aboutImage)` with `sizes="(min-width:1024px) 33vw, 100vw"` and `className="size-full object-cover"`, in a box with `aspect-[4/3]`. It is below the fold, so `ImageReveal` is fine here (not LCP). Use `rounded-none` and bleed to the right edge on `lg`; keep side padding below `lg`.

5. Home page: edit `app/page.tsx`
   - Add `capabilities: <Capabilities />` and `about: <AboutTeaser />` to the `implemented` lookup. Don't touch `homeSections`.

## UI Details

- Tokens only. Section spacing `py-20 md:py-28`. Tap targets at least 44px (`TextLink` already meets it). Focus rings per `ui-context.md`.
- Reduced motion is handled by the primitives. Add no motion of your own.
- No horizontal scroll at 375px, including with the bleeding image.

## Scope Limits

- Don't write any new copy. Every sentence on these sections comes from `content/company.ts`. Only labels ("Services", "Our capabilities", "About us", "Years experience", "Read more") are UI text.
- Don't add capability descriptions, "Read more" links on pillars, or statistics beyond `yearsOfExperience`.
- Don't build the sectors, current work, previous work, stats or any later section, or the `/about` page. The "Read more" link 404s until spec 17.
- Don't change the hero, the header or footer, the motion primitives, or `homeSections`.
- Don't add a dependency or a color.
- Don't add a second copy of the 25 figure anywhere. Spec 11 reuses `company.yearsOfExperience`.

## Notes

- Read `context/ui-context.md` (Signature Patterns: highlight block, dot grid) and `context/source/About_Prolinks_and_Team_Profiles.pdf` (About Prolinks) first.
- The about photo is an unverified choice (`sidi-ayokas-place/upper-slab-reinforcement`). Look at it in the browser, and record the final image in the tracker.
- Update `context/progress-tracker.md` when done and tick 09.

## Check When Done

- `/` shows the capabilities and about sections in place of their placeholders, in order, between the hero and the remaining placeholders.
- Capabilities: five pillars with the five PDF names, each with an icon. No pillar contains a link. The lead paragraph matches `whatWeDo[0]` exactly.
- About: the block counts up to 25 with a "+" when scrolled into view, and shows "25+" in the HTML without JavaScript (`curl -s localhost:3000 | grep -o "25"`). The intro text matches `intro[0]`. "Read more" links to `/about`.
- Reduced motion: the counter shows 25+ immediately and nothing animates.
- At 375px the order is block, text, image. There is no horizontal scroll. At 1280px the image reaches the right edge.
- `grep -rn "25" components/home` finds no literal 25 (it comes from `company.yearsOfExperience`).
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
