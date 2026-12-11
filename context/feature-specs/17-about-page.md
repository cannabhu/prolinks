Build the `/about` page from the existing company and team content:
- the company story and a wide photo banner
- What We Do, with the capabilities and sectors
- Our Approach
- four team profiles with monogram avatars and expandable full profiles
- a closing contact band

All copy is verbatim from `content/company.ts` and `content/team.ts`. This spec writes no new copy and adds no people photos.

## What to Install

- All required packages are already installed.

## Implementation

1. Content: create `content/about.ts`
   - `aboutPageContent = { bannerImage: { slug: "bells-chemical-laboratory", name: "brick-cladding" } } as const`, a wide construction photo (2048×922). It is an unviewed choice; the owner can swap the line. It resolves through `getMediaByName`.

2. Team helper: create `lib/team.ts`
   - `getInitials(name: string): string`: strip a leading honorific (`Arc.`, `Engr.`, `Dr.`, `Prof.`, `Mr`, `Mrs`, `Ms`, case-insensitive, with or without the dot), split the rest on spaces, and return the uppercased first letter of the first word plus the first letter of the last word. Expected: `"Arc. Adekola Babatunde Surajudeen"` → `AS`, `"Arc. Abiola Adekola"` → `AA`, `"Arc. Mariam Atinuke Abdulsalam"` → `MA`, `"Engr. Yahaya A. Abdulfatai"` → `YA`. A single-word name returns one letter.

3. Intro: `components/about/about-intro.tsx` (server)
   - `<section aria-labelledby="about-heading" className="overflow-x-clip pt-16 md:pt-24">` in `max-w-7xl mx-auto px-5 md:px-8`. `SectionHeading as="h1"` with label "About us" and heading `company.name` (`id="about-heading"`), then `company.tagline` in `font-display text-xl md:text-2xl font-bold uppercase tracking-tight text-ink` and both `company.intro` paragraphs verbatim in `Reveal` (`text-copy text-base md:text-lg leading-relaxed`, `max-w-3xl`). A `DotGrid` (`aria-hidden`) behind the heading's right side.
   - Banner below the text, full-bleed: `Parallax` (`className="mt-12 aspect-[21/9] md:aspect-[3/1]"`) with `MediaImage` for `getMediaByName(...aboutPageContent.bannerImage)`, `priority`, `sizes="100vw"`, `className="size-full object-cover"`. It may be the LCP image, so use no `ImageReveal` or opacity animation.

4. What we do: `components/about/what-we-do.tsx` (server)
   - `<section aria-labelledby="what-we-do-heading" className="py-20 md:py-28">`. From `lg`, 12 columns: `SectionHeading` (label "Services", heading "What we do", `id="what-we-do-heading"`) in 5 columns, and in 7 columns both `company.whatWeDo` paragraphs verbatim in `Reveal`, then a "Capabilities" label (`font-display text-xl font-extrabold uppercase`) over a `<ul>` of `company.capabilities` (a `bg-brand` 8px dot bullet and the text in `text-ink font-medium capitalize`), then a "Sectors" label over a `<ul>` of chips from `company.sectorsServed` (`rounded-full bg-surface px-4 py-2 font-display text-sm font-bold uppercase`). Stacked below `lg`.

5. Approach: `components/about/approach.tsx` (server)
   - A full-width `bg-surface` band, `<section aria-labelledby="approach-heading" className="py-20 md:py-28">`. `SectionHeading` (label "How we work", heading "Our approach", `id="approach-heading"`) and both `company.approach` paragraphs verbatim in `Reveal`, in a `max-w-3xl` column.

6. Team: `components/about/team-card.tsx` and `components/about/team-section.tsx` (server)
   - `TeamSection`: `<section id="team" aria-labelledby="team-heading" className="py-20 md:py-28">` with `SectionHeading` (label "Team", heading "Meet the team", `id="team-heading"`) and a `<ul>` grid `gap-8 md:grid-cols-2` of `getTeam()` in stored order (the founder first), each in a `Reveal as="li"`.
   - `TeamCard` (props `{ member: TeamMember }`, `id={member.slug}` on the card): `rounded-2xl bg-base p-6 md:p-8 shadow-sm border border-surface`. A 72px `bg-brand rounded-full` avatar with `getInitials(member.name)` (`font-display text-2xl font-extrabold text-ink`, `aria-hidden`), then the name (`<h3>`, `font-display text-xl md:text-2xl font-extrabold uppercase leading-tight`) and the title (`text-copy`). Always show `member.bio[0]`.
   - Then a native `<details>` (no JavaScript, closed by default) whose `<summary>` is the UI label "Full profile" with a chevron that rotates when open (`group-open:rotate-180`, `motion-reduce:transition-none`) and a 44px tall tap area. Inside, in this order, each only when present:
     - the remaining `bio` paragraphs
     - "Qualifications": the `qualifications` list
     - "Responsibilities": the `responsibilities` list
     - "Experience": the `experience` list
     - "Focus": the `focus` text
   - Section labels are `font-display text-lg font-extrabold uppercase text-ink`. List items are `text-copy`.
   - **No people photos, no social links, and never a registration number.** When headshots exist they will replace the monogram in a later change (tracker → Human Inputs Needed).

7. Page: `app/about/page.tsx` (server)
   - Render `AboutIntro`, `WhatWeDo`, `Approach`, `TeamSection`, then `<ContactBand id="about-contact" />`.
   - `ContactBand` comes from spec 16 (`components/ui/contact-band.tsx`, required prop `id`). If it doesn't exist yet, extract it from `components/home/contact-cta.tsx` exactly as spec 16 step 1 describes (home HTML must not change) and log the deviation in the tracker.
   - No `metadata` export (spec 21).

## UI Details

- Tokens only. Section spacing `py-20 md:py-28`. Tap targets at least 44px (the `<summary>` included). Focus rings per `ui-context.md` (`outline-ink`).
- Reduced motion: handled by the primitives and `motion-reduce:` classes. No horizontal scroll at 375px.

## Scope Limits

- Don't write or edit any company or team copy, and don't add awards, certifications, client names, years or statistics that aren't in the content files.
- Don't add team photos, social links, a downloadable profile or a company timeline.
- Don't build Health & Safety, Careers or Clients pages.
- Don't build `/contact` (spec 18), page transitions (spec 19) or metadata (spec 21).
- Don't change the home page's look, the header, the footer or the motion primitives.
- Don't add a dependency or a color, and don't render `"TODO"`.

## Notes

- Read `content/company.ts`, `content/team.ts`, `context/source/About_Prolinks_and_Team_Profiles.pdf` and `context/ui-context.md` first.
- The PDF's section headings differ per person ("Qualifications & Professional Affiliations" / "… Memberships" / "… Registration", "Selected Project Experience"). The schema doesn't store them, so the page uses the generic labels above.
- The banner photo is an unviewed choice. Record the final image in the tracker.
- Update `context/progress-tracker.md` when done and tick 17.

## Check When Done

- `/about` builds as static. It has exactly one `<h1>` (the company name), then sections in order: intro and banner, What we do, Our approach, Meet the team, contact band.
- The intro, What we do and Approach paragraphs equal the `content/company.ts` strings exactly. Five capabilities and five sector chips show.
- Four team cards in the order founder, Abiola, Mariam, Yahaya, with the monograms `AS`, `AA`, `MA`, `YA` (`getInitials` check with `tsx`). Each shows its first bio paragraph, and "Full profile" opens and closes with mouse, Enter and Space, with no JavaScript required.
- The full profiles contain no COREN registration number (`curl -s localhost:3000/about | grep -c "R.58897"` prints 0) and the page contains no `TODO`.
- The banner is the only `fetchpriority="high"` image and has no `data-reveal` ancestor.
- The contact band has the id `about-contact`. With every contact value `TODO` it shows only the "Contact us" pill, and there are no `tel:`, `mailto:` or `wa.me` strings.
- The header "About" link is active on `/about`, and the footer link and the home page's "Read more" resolve.
- At 375px the layout stacks with no horizontal scroll. With reduced motion nothing animates.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
