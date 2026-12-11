Build the site chrome that wraps every page:
- the contact-link helpers
- header with a mobile menu
- footer
- a mobile contact bar
- a floating WhatsApp button
- the skip link

Contact values are still `TODO`, so this spec defines how each contact action behaves while its value is unset. It adds no animation library and no new pages.

## What to Install

- `lucide-react` (v1; confirm the icon names `Phone`, `Mail`, `MapPin`, `Menu`, `X` and `ArrowRight` exist in the installed version)

## Implementation

1. Contact links: `lib/contact-links.ts`
   - `telHref(phone: string): string | null`. Returns `null` for `"TODO"` or when there are no digits. Otherwise keep a leading `+` and the digits, and drop spaces, brackets and hyphens (`"+234 803 123 4567"` → `"tel:+2348031234567"`).
   - `mailtoHref(email: string): string | null`. `null` for `"TODO"`.
   - `whatsappHref(number: string, message?: string): string | null`. `null` for `"TODO"`. Otherwise `https://wa.me/<number>` plus `?text=${encodeURIComponent(message)}` when a message is given.
   - `getContactActions(site = getSiteConfig()): ContactAction[]` returns the actions that should render, in the order Call, WhatsApp, Email. A `ContactAction` is `{ kind: "call" | "whatsapp" | "email"; label: string; href: string | null; display: string }`, where `display` is the raw phone or email value, or the string `"WhatsApp"`.
     - Rule: an action is included when `href !== null`, or when `process.env.NODE_ENV !== "production"`. So in development an unset action appears with `href: null`, and in a production build it is absent.
   - Use `isTodo` from `lib/content.ts`. Labels are UI text: "Call", "WhatsApp", "Email".

2. Shared UI
   - `components/ui/pill-cta.tsx`: the pill CTA from `ui-context.md` (`bg-brand text-ink rounded-full px-7 py-3.5 font-display font-bold uppercase`, brand glow shadow, optional `ArrowRight`). Props: `href`, `children`, `icon?`, `external?`. Use `next/link` for internal hrefs and `<a target="_blank" rel="noopener noreferrer">` when `external`. Spec 07 reuses this component and must not recreate it.
   - `components/ui/whatsapp-icon.tsx`: a local inline SVG of the WhatsApp mark, `size-5` by default, `fill="currentColor"`, `aria-hidden`.
   - `components/layout/contact-link.tsx`: renders one `ContactAction` as a link with its icon (`Phone`, `WhatsAppIcon`, `Mail`). When `href` is `null` it renders a `<span aria-disabled="true" title="TODO: set <field> in content/site.ts">` with `opacity-50`. This only ever happens in development, per step 1.

3. Navigation data: `content/navigation.ts`
   - `navLinks = [{ label: "Home", href: "/" }, { label: "Work", href: "/work" }, { label: "About", href: "/about" }, { label: "Contact", href: "/contact" }]`.
   - `components/layout/nav-links.tsx` (client, `usePathname`): renders these as `<nav aria-label="Main">` items. The active item is `text-ink` with an underline in `bg-brand`, and the others are `text-copy`. A link is active when `pathname === href`, or when `href !== "/"` and the path starts with `href + "/"`. Add `aria-current="page"` to the active link.

4. Header: `components/layout/site-header.tsx` (server)
   - `sticky top-0 z-40 bg-base/90 backdrop-blur`, `max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-20`, with a wordmark on the left. Show the active-state change on scroll later (spec 19); don't add scroll logic here.
   - Wordmark `components/ui/wordmark.tsx`: the first word of `getCompany().name`, uppercased, in `font-display font-extrabold` on a `bg-brand` block, linking to `/`, with `aria-label` set to the full company name. It stays a text wordmark until the owner supplies an SVG logo.
   - From `md` up: `NavLinks`, then a Call `PillCta` with a `Phone` icon, built from the Call action. Omit it when the Call action isn't in `getContactActions()`.
   - Below `md`: a menu button (see step 5).

5. Mobile menu: `components/layout/mobile-menu.tsx` (client)
   - A 44px `Menu` / `X` button with `aria-expanded`, `aria-controls` and an accessible label. It opens a full-screen `bg-ink text-base` panel built on a native `<dialog>` opened with `showModal()`. This gives the focus trap and Esc handling without a library.
   - The panel holds large `font-display` nav links (`text-4xl font-extrabold uppercase`; the active one is underlined in `bg-brand`) and the contact actions as `ContactLink`s. Focus rings on ink use `outline-brand`.
   - Close on Esc, on the close button, on a nav-link click, and when `pathname` changes. Lock page scroll while open (`document.body.style.overflow`, restored on close and on unmount). Return focus to the menu button on close.
   - Use CSS transitions only (opacity, plus `translate-y` on the links), with `motion-reduce:transition-none`. Don't install Motion yet (spec 06).

6. Footer: `components/layout/site-footer.tsx` (server)
   - `bg-surface`, with a `PillCta` "Contact us now" linking to `/contact`, overlapping the top edge (`-translate-y-1/2`) as in the template.
   - Three columns from `md`, stacked below:
     - Brand: the wordmark, `company.tagline` and `company.strapline`.
     - Explore: `navLinks`.
     - Contact: the actions from `getContactActions()` as `ContactLink`s showing `display`, then the address (`MapPin`) and `socials` as text links. Skip the address when `isTodo(site.address)` and the socials when empty.
   - Under it, a `bg-ink text-base` bar: `© <year> <company.name>. Est. <company.founded>.` The year is `new Date().getFullYear()`.

7. Floating actions
   - `components/layout/contact-bar.tsx` (server): a fixed bottom bar below `md` (`md:hidden`) with the three actions side by side. Each target is at least 44px tall, over `bg-base` with a top border in `border-surface`, and it respects `env(safe-area-inset-bottom)`. Render nothing when there are no actions.
   - `components/layout/floating-whatsapp.tsx` (server): from `md` up (`hidden md:flex`), a fixed bottom-right 56px `bg-brand rounded-full` link with the WhatsApp icon and `aria-label="Chat on WhatsApp"`. Render nothing when the WhatsApp action isn't available.

8. Root layout: edit `app/layout.tsx`
   - Order inside `<body>`: a "Skip to content" link (visually hidden until focused, `href="#main"`), `SiteHeader`, `<main id="main">`, `SiteFooter`, `ContactBar`, `FloatingWhatsApp`.
   - When the contact bar renders, add bottom padding on mobile only (`pb-16 md:pb-0`) so the footer's last line isn't hidden behind it. Compute this from the same `getContactActions()` result.
   - Edit `app/page.tsx`: change its outer `<main>` to a `<div>`, because the layout owns `<main>`. Change nothing else on that page.

## UI Details

- Tokens only. Focus ring `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink` (`outline-brand` on ink). Icons `size-4` inline, `size-5` in buttons.
- Everything text-bearing in nav and buttons is `font-display uppercase`. Every interactive target is at least 44×44px.
- Use the radius scale from `ui-context.md`. Don't add colors.

## Scope Limits

- Don't install Motion, Lenis or Embla, and don't add scroll-linked header behavior (specs 06, 19).
- Don't create `/work`, `/about` or `/contact`, or stub pages. Their nav links 404 until specs 13, 17 and 18.
- Don't fill in `content/site.ts` values. They stay `"TODO"`. Don't invent a phone, address or hours.
- Don't add a dropdown nav, search, language switch, cookie banner, newsletter, contact form or map.
- Don't add social brand icons: socials render as text links.
- Don't hardcode `tel:`, `mailto:` or `wa.me` anywhere outside `lib/contact-links.ts`.
- Don't render `"TODO"` text in a production build.
- Don't touch the image or video pipelines, or the content model.

## Notes

- Read `context/ui-context.md` (Layout Patterns, Signature Patterns, Icons) and `context/architecture-context.md` (Contact Model) first.
- `ui-context.md` says the header becomes sticky with a blur on scroll. Here it is sticky with a constant blur; spec 19 refines it.
- Update `context/roadmap.md`: 07-home-shell no longer creates `pill-cta` (it exists from this spec). Update `ui-context.md` if the final names differ.
- Update `context/progress-tracker.md` when done and tick 05.

## Check When Done

- In dev, with all contact values `TODO`: the header, menu, footer and bar show disabled Call, WhatsApp and Email items with the `TODO` tooltip, and the floating WhatsApp button is hidden.
- After `npm run build && npm start`, `curl -s localhost:3000 | grep -cE "tel:|mailto:|wa.me|TODO"` prints `0`, and the page has no contact bar and no floating button.
- With temporary test values in `content/site.ts` (revert afterwards): the hrefs are `tel:+2348031234567`, `mailto:…` and `https://wa.me/2348031234567?text=Hello%20Prolinks%2C…`. At 375px wide the bar shows three targets of at least 44px, and the footer's last line is visible above it. From `md` up the floating button appears and the bar is gone.
- Mobile menu: opens and closes by button, Esc and link click. Focus moves into it and returns to the button, background scroll is locked while open, and nothing animates under `prefers-reduced-motion`.
- "Skip to content" is the first Tab stop and moves focus to `#main`. The page has exactly one `<main>`.
- The active nav link shows `aria-current="page"` (check `/`). Footer shows tagline, strapline, `© <year> Prolinks Projects Limited. Est. 2001.`
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
