Replace the last three placeholders on `/` (`testimonials`, `clients`, `contact-cta`) with real sections:
- a testimonial carousel and a client-names strip, both **hidden by default** behind the flags in `content/site.ts`
- a contact call-to-action band that follows the contact rules from spec 05

When this spec is done, every home section is implemented. It builds no `/contact` page.

## What to Install

- All required packages are already installed.

## Implementation

1. Dark carousel controls: edit `components/ui/carousel.tsx`
   - Add an optional `tone?: "light" | "dark"` prop, default `"light"`. The current look (white chevrons and dots, for use over photos) must not change. With `"dark"`, the chevrons are `text-ink` and the dots are `bg-ink` (selected) and `bg-ink/30` (others), and the focus ring is `outline-ink`. This is the only change to that file.

2. Home helpers: edit `lib/home.ts`
   - `getTestimonialsToShow(): Testimonial[]`. Returns `[]` when `site.flags.showTestimonials` is false. When the flag is true it returns `site.testimonials`, and **throws** (failing the build) if the list is empty or if any `quote`, `name` or `role` is a TODO (`isTodo`). The message says what to fix in `content/site.ts`.
   - `getClientNamesToShow(): string[]`. Same pattern with `site.flags.showClientLogos` and `site.clientNames` (throws if the flag is on and the list is empty or contains a TODO).
   - Content present while the flag is off stays hidden. The flag is the switch.

3. Testimonials: `components/home/testimonials.tsx` (server)
   - `const items = getTestimonialsToShow()`. If empty, return `null`: no section, no placeholder.
   - `<section id="testimonials" aria-labelledby="testimonials-heading" className="scroll-mt-16 md:scroll-mt-20 py-20 md:py-28">` with `SectionHeading align="center"`, label "Testimonials" and heading "Client reviews" (`id="testimonials-heading"`).
   - Below it, a `max-w-3xl mx-auto` `Carousel` (`tone="dark"`, `label="Client reviews"`, `controls={items.length > 1}`) with one slide per item. Each slide is a `<figure>` with `rounded-2xl bg-base shadow-xl p-8 md:p-12 mx-5 md:mx-14 text-center`, a `<blockquote>` (`text-copy text-lg md:text-xl leading-relaxed`) and a `<figcaption>` with the name (`font-display text-xl font-extrabold uppercase text-ink`) and the role (`text-copy`).
   - All text comes from `site.testimonials`. Don't add quote marks as content; style them in CSS if wanted.

4. Clients: `components/home/clients.tsx` (server)
   - `const names = getClientNamesToShow()`. If empty, return `null`.
   - `<section id="clients" aria-labelledby="clients-heading" className="scroll-mt-16 md:scroll-mt-20 pb-20 md:pb-28">`. A small centered label "Clients" (`id="clients-heading"`, `font-display text-xl font-medium uppercase tracking-tight`), then a `<ul>` that wraps and centers (`flex flex-wrap justify-center gap-x-12 gap-y-6`), each name in an `<li>` as `font-display text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-copy`, wrapped in a `Reveal`.
   - **Names only, no logos.** No logo files exist, so `showClientLogos` currently shows a text strip. Note this in the tracker.

5. Contact CTA band: `components/home/contact-cta.tsx` (server)
   - `<section id="contact-cta" aria-labelledby="contact-cta-heading" className="scroll-mt-16 md:scroll-mt-20 pb-28 md:pb-32 pt-8">`. Always rendered. Leave at least 6rem under it so the footer's overlapping "Contact us now" pill (spec 05) doesn't touch the band.
   - Inside `max-w-7xl mx-auto px-5 md:px-8`, a `relative overflow-hidden rounded-2xl bg-ink p-8 md:p-16` card with a `DotGrid` (`aria-hidden`) at its top right and `SectionHeading invert` with label "Get in touch" and heading "Start a project" (`id="contact-cta-heading"`). These are UI labels.
   - Actions: `const actions = getContactActions()`.
     - If there are any, render them as `ContactLink variant="pill" tone="ink"` in a `flex flex-wrap gap-3` row.
     - If there are none (production with every contact value still `TODO`), render `PillCta href="/contact"` with the label "Contact us".
   - Never write `tel:`, `mailto:` or `wa.me` here. Don't show a `"TODO"` string.

6. Home page: edit `app/page.tsx`
   - Add `testimonials: <Testimonials />`, `clients: <Clients />` and `"contact-cta": <ContactCta />` to the `implemented` lookup. Keep `homeSections` and `section-placeholder.tsx` in place (the placeholder is no longer used by `/`, but later pages may reuse it).

## UI Details

- Tokens only. Text on the `bg-ink` card uses `text-base`. Focus rings: `outline-brand` on ink, `outline-ink` elsewhere. Tap targets at least 44px.
- Reveals use the primitives, and reduced motion is handled by them. No horizontal scroll at 375px.

## Scope Limits

- Don't invent testimonials, client names, logos or quotes. `site.testimonials` and `site.clientNames` stay empty, and both flags stay `false` in committed content.
- Don't build a logo carousel, logo file handling or an image pipeline for logos.
- Don't build `/contact` (spec 18) or change the footer, header, contact bar or floating button.
- Don't change `lib/contact-links.ts`, or write contact URLs outside it.
- Don't change the other home sections, the motion primitives or `homeSections`. The only edit to the carousel is the `tone` prop.
- Don't add a dependency or a color.

## Notes

- Read `context/architecture-context.md` (Contact Model, Invariants 1–2) and `context/ui-context.md` (Layout Patterns) first.
- Testimonials need the person's permission before the owner turns the flag on (tracker → Human Inputs Needed). The build-time guards exist so a half-filled change can't ship.
- Update `context/progress-tracker.md` when done and tick 12. Note that Phase 2 (Home) is complete.

## Check When Done

- Default state: `/` HTML has no `#testimonials` and no `#clients`, and has `#contact-cta`. In a production build with every contact value `TODO`, the band shows only a "Contact us" pill linking to `/contact`, and `curl -s localhost:3000 | grep -cE "tel:|mailto:|wa.me|TODO"` prints `0`.
- In development, the band shows the three contact actions as disabled pills with the `TODO` tooltip.
- With temporary test contact values (revert afterwards): the band shows Call, WhatsApp and Email pills with the hrefs from `lib/contact-links.ts`.
- Temporary content checks (revert afterwards):
  - `showTestimonials: true` with 2 testimonials renders a carousel with 2 slides, dark controls, dots and arrow-key support; with 1 testimonial there are no controls.
  - `showTestimonials: true` with an empty list, or with a `"TODO"` field, fails `npm run build` with the message from `getTestimonialsToShow`.
  - `showClientLogos: true` with 3 names renders the strip; with an empty list it fails the build; with the flag off and names present, nothing renders.
- The hero carousel still looks the same (light tone is unchanged).
- Reduced motion: reveals and hover transitions are off. At 375px: no horizontal scroll, and the pills wrap.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
