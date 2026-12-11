Build the `/contact` page:
- large tappable cards for Call, WhatsApp and Email
- an office address with a "Get directions" link
- text links for any social profiles

Every value comes from `content/site.ts`, and every unset value is handled: while a value is `TODO`, its part of the page is a disabled card in development and is absent in production. There is no form, no map embed and no opening hours.

## What to Install

- All required packages are already installed.

## Implementation

1. Directions link: edit `lib/contact-links.ts`
   - Add `directionsHref(address: string): string | null`. Returns `null` for `"TODO"` or an empty string, otherwise `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`. It is a plain link: no embed, no API key.
   - Edit `components/layout/contact-link.tsx`: export the existing `ActionIcon` component (no behavior change) so the cards reuse it.

2. Contact card: `components/contact/contact-card.tsx` (server)
   - Props: `{ action: ContactAction }`. UI text by kind: `call` → "Call now", `whatsapp` → "Chat on WhatsApp", `email` → "Send an email".
   - Available (`href !== null`): the whole card is an `<a href>` (`group flex min-h-11 flex-col gap-4 rounded-2xl bg-surface p-6 md:p-8 transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0`, focus ring `outline-ink`). WhatsApp opens in a new tab with `target="_blank" rel="noopener noreferrer"`.
   - Contents: a 56px `bg-brand rounded-full` circle with `ActionIcon` (`size-6` ink), the label (`<h2>`, `font-display text-xl md:text-2xl font-extrabold uppercase`), the display value for `call` and `email` (`action.display`, `text-copy text-lg break-words`) or, for WhatsApp, the UI line "Opens a chat with a prefilled message." (`text-copy`), then the CTA text with a decorative `ArrowButton` at the bottom-right.
   - Unavailable (`href === null`, development only): the same card as a `<div aria-disabled="true" title="TODO: set <phone|whatsapp|email> in content/site.ts">` with `opacity-50` and no hover.

3. Office card: `components/contact/office-card.tsx` (server)
   - Props: `{ address: string }`. A `rounded-2xl border border-surface p-6 md:p-8` card with `MapPin`, the label "Office" (`<h2>`), the address (`whitespace-pre-line text-copy text-lg`) and a "Get directions" `TextLink`-style external link from `directionsHref` (`target="_blank" rel="noopener noreferrer"`, 44px tall). Render nothing when `directionsHref` is `null`. `TextLink` only supports internal hrefs plus plain anchors: use it only if it renders correctly for an `https:` URL (it does for non-`/` hrefs, as a plain `<a>`), and add `target` and `rel` by wrapping or extending it minimally.

4. Dev notice: `components/contact/unset-notice.tsx` (server)
   - Returns `null` in production (`process.env.NODE_ENV === "production"`) and when nothing is unset. In development, a dashed `border-copy-subtle rounded-2xl bg-surface p-5` box that lists the unset fields ("Unset in content/site.ts: phone, whatsapp, email, address") using `isTodo`. It exists so the owner notices missing values and never ships.

5. Page: `app/contact/page.tsx` (server)
   - `<div className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28">` with `SectionHeading as="h1"`, label "Contact" and heading "Get in touch", and a `DotGrid` (`aria-hidden`) behind it.
   - `const actions = getContactActions()` and `const site = getSiteConfig()`.
   - Cards: a grid of `ContactCard`s, one per action. Pick the desktop column class from a literal map `{ 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3" }` by `actions.length` (Tailwind needs literal class names), with `gap-4 md:gap-6`. Wrap each card in `Reveal`.
   - Below: `OfficeCard` when the address is set, then socials from `site.socials` as text links (`font-display font-bold uppercase text-ink`, `target="_blank" rel="noopener noreferrer"`, 44px tall) when there are any, then `UnsetNotice`.
   - **Nothing-available state:** when there are no actions, no address and no socials (production with everything unset), show a `rounded-2xl bg-surface p-8` box with the UI text "Contact details are not available yet." Never print `TODO`.
   - Always end with `TextLink href="/work"` labelled "View our work", so the page never dead-ends.
   - Don't use `ContactBand` here: it would repeat the page's own content. No `metadata` export (spec 21).

## UI Details

- Tokens only. Tap targets at least 44px (cards are larger). Focus rings per `ui-context.md`.
- Reduced motion: handled by the primitives and the `motion-reduce:` classes. No horizontal scroll at 375px, and long emails wrap (`break-words`).

## Scope Limits

- Don't build a contact form, a map embed, an iframe, or anything that needs an API key.
- Don't add opening hours, a response-time promise, a team directory or any copy about the company. The only sentences are the UI strings in this spec.
- Don't add fields to `SiteConfig` or change values in `content/site.ts`. Don't invent a phone, address or email.
- Don't change `lib/contact-links.ts` beyond `directionsHref`, or write `tel:`, `mailto:`, `wa.me` or maps URLs outside it.
- Don't change the header, footer, contact bar, floating WhatsApp button, `ContactBand` or the motion primitives.
- Don't add a dependency or a color.

## Notes

- Read `context/architecture-context.md` (Contact Model) and `context/progress-tracker.md` → Human Inputs Needed first. All four contact values are still `TODO`, so a production build of this page currently shows only the "not available yet" box. Make sure the owner knows before deploying (note it in the tracker).
- Update `context/progress-tracker.md` when done, tick 18, and note that Phase 4 (About and Contact) is complete.

## Check When Done

- `/contact` builds as static with exactly one `<h1>`. In development with all values `TODO`: three disabled cards (with the `TODO` tooltips) and the dev notice listing phone, whatsapp, email and address.
- In a production build with all values `TODO`: only the "Contact details are not available yet." box and the "View our work" link. `curl -s localhost:3000/contact | grep -cE "tel:|mailto:|wa.me|google.com/maps|TODO"` prints 0.
- With temporary test values in `content/site.ts` (revert afterwards): the Call card shows the number and links with `tel:`; the WhatsApp card opens `https://wa.me/<digits>?text=…` in a new tab; the Email card shows the address and links with `mailto:`; the office card shows the address with line breaks and a "Get directions" link whose `query` is URL-encoded. With only two values set, the grid has two columns.
- Cards are fully tappable and keyboard-focusable. The header "Contact" link is active, and the footer pill, the home CTA band and the work and about CTA bands all reach `/contact`.
- At 375px the cards stack with no horizontal scroll. With reduced motion nothing animates.
- `grep -rnE "#[0-9A-Fa-f]{6}" components app --include=*.tsx` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
