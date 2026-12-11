Scaffold the Next.js 16 app in this repo, with TypeScript strict, Tailwind v4 design tokens, Montserrat and Poppins fonts, and lint. The root page is a temporary token preview. This spec adds no content, media, header, footer or animation.

## What to Install

- Through `create-next-app@16`: `next`, `react`, `react-dom`, `typescript`, `tailwindcss` v4, `@tailwindcss/postcss`, `eslint`, `eslint-config-next`
- `tsx` (dev dependency, used by later media scripts)

## Implementation

1. Scaffold into a temporary folder and merge
   - The repo root already has `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `context/` and `media-source/`, so `create-next-app` will refuse to run in place. Run it in `./.scaffold-tmp` with App Router, TypeScript, Tailwind, ESLint, no `src/` dir, import alias `@/*` and npm. Check `npx create-next-app@16 --help` for the current flag names.
   - Move everything from `.scaffold-tmp/` into the repo root **except** `AGENTS.md`, `CLAUDE.md`, `.gitignore`, `README.md` and `.git`. Our versions win. Append any ignore lines the scaffold had that ours lacks (for example `next-env.d.ts`, `*.tsbuildinfo`) to our `.gitignore`. Then delete `.scaffold-tmp/`.
   - `package.json` name is `prolinks-portfolio`. Add `"typecheck": "tsc --noEmit"`.
   - `npm i -D tsx`

2. Configure TypeScript and Next
   - Edit `tsconfig.json`: `"strict": true` and `"noUncheckedIndexedAccess": true`. Keep `paths: { "@/*": ["./*"] }`.
   - Edit `next.config.ts`: `reactStrictMode: true` and `images: { unoptimized: true }` (images are pre-optimized; see the tracker's Architecture Decisions). Do not set `output: "export"`; Vercel serves the prerendered pages.

3. Design tokens
   - Replace `app/globals.css` with `@import "tailwindcss";` and a single `@theme` block that declares exactly the tokens in `context/ui-context.md`:
     - `--color-brand: #F7DD35`
     - `--color-ink: #000000`
     - `--color-copy: #5C5C5C`
     - `--color-copy-subtle: #969696`
     - `--color-surface: #F2F2F2`
     - `--color-base: #FFFFFF`
     - `--font-display: var(--font-montserrat)`
     - `--font-sans: var(--font-poppins)`
   - Base layer: `html { background: var(--color-base); color: var(--color-ink); }`, `body` uses `font-sans` with antialiasing, and `::selection` is `bg-brand text-ink`.
   - Add a reduced-motion base rule: under `@media (prefers-reduced-motion: reduce)`, set `scroll-behavior: auto` on `html`.
   - Remove the scaffold's dark-mode variables and media query entirely. The site is light only.

4. Fonts and root layout
   - Edit `app/layout.tsx`. Use `next/font/google`:
     - `Montserrat({ subsets: ["latin"], weight: ["500","700","800"], variable: "--font-montserrat", display: "swap" })`
     - `Poppins({ subsets: ["latin"], weight: ["400","500"], variable: "--font-poppins", display: "swap" })`
   - Apply both variables on `<html lang="en">`.
   - Set `metadata` to `{ title: "Prolinks Projects" }` only. This is a temporary exception to invariant 1, because `content/` doesn't exist yet. Spec 21 sources metadata from `content/`.

5. Token preview page (temporary, replaced in spec 07)
   - Replace `app/page.tsx` with a server component that shows:
     - six swatches, one per color token, labelled with the utility name only (for example `bg-brand`). Don't write hex values in TSX.
     - one `font-display` heading using the label + big-heading pattern from `ui-context.md`
     - one `font-sans` paragraph in `text-copy`
     - one `bg-brand rounded-full` pill button.
   - Use only token utilities. The text is placeholder UI labels (token names), not company copy.
   - Delete the scaffold's `public/*.svg` files and any unused assets.

6. Lint
   - Keep the scaffold's `eslint.config.mjs` (`next/core-web-vitals` + `next/typescript`). Add no extra rules in this spec.

## UI Details

- Tokens only: `bg-brand`, `bg-ink`, `bg-surface`, `bg-base`, `text-ink`, `text-copy`, `text-copy-subtle`, `font-display`, `font-sans`.
- Preview layout: `max-w-7xl mx-auto px-5 md:px-8 py-20`. Swatches are in a `grid grid-cols-2 md:grid-cols-3 gap-4` grid, each `rounded-2xl`.

## Scope Limits

- Don't create `content/`, `types/` or any Zod schema yet (spec 02).
- Don't add the header, footer, contact links or WhatsApp button (spec 05).
- Don't install Motion, Lenis, Embla, lucide-react, Zod or sharp yet. Each arrives with the spec that uses it.
- Don't create `tailwind.config.js`. Tailwind v4 tokens live in `@theme`.
- Don't touch `AGENTS.md`, `CLAUDE.md`, `context/` or `media-source/`.
- Don't add a dark theme or any color outside the token table.
- Don't add Prolinks copy, a logo or images.

## Notes

- Read `AGENTS.md`, `context/ui-context.md` and `context/code-standards.md` first.
- Next 16 may differ from your training data. Check `node_modules/next/dist/docs/` (if present) and nextjs.org/docs for `next.config.ts`, fonts and ESLint config conventions.
- If `create-next-app` generated files this spec doesn't mention (for example its own `AGENTS.md`), don't keep them. Log what was discarded in the tracker.
- Update `context/progress-tracker.md` when done, and tick 01.

## Check When Done

- `npm run dev` serves `/` with six labelled swatches in the right colors, a Montserrat heading and a Poppins paragraph.
- `app/globals.css` has exactly the 6 color tokens and 2 font tokens, and no dark-mode block.
- No `tailwind.config.*` file exists. `grep -rE "#[0-9A-Fa-f]{6}" app --include=*.tsx` finds nothing.
- `AGENTS.md`, `CLAUDE.md` and `.gitignore` are our versions, and `.scaffold-tmp/` is gone.
- `git status` does not list `media-source/`.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
