Create the typed, Zod-validated content layer. It covers the schemas in `types/content.ts`, the content files for 11 projects, the company, the team and site config, and the query helpers in `lib/`. This spec renders nothing and does not touch media.

## What to Install

- `zod` (v4)

## Implementation

1. Schemas: `types/content.ts`
   - Define exactly the names in `context/architecture-context.md` → Content Model:
     - `ProjectSlug`: a `z.enum` of the 11 slugs, in the order of the slug table
     - `Sector`
     - `ProjectStatus`
     - `MediaRole`
     - `Project`
     - `Company`
     - `TeamMember`
     - `Testimonial`
     - `SiteConfig`
   - Export each schema as `XSchema` and its inferred type as `X`. Use `.strict()` on objects.
   - `Project` fields:
     - `slug`
     - `number` (int 1–11)
     - `title`
     - `subtitle`
     - `sector`
     - `location`
     - `funding` (string, optional)
     - `status`
     - `year` (int, nullable)
     - `roles` (non-empty string[])
     - `overview`, `scope`, `brief`, `process` (strings)
     - `featured` (boolean)
   - `TeamMember`: `slug`, `name`, `title`, `bio` (string[] of paragraphs), `qualifications` (string[]), `responsibilities` (string[], optional), `experience` (string[]), `focus` (string, optional).
   - `Company`: `name`, `founded` (2001), `tagline`, `strapline`, `intro` (string[]), `whatWeDo` (string[]), `capabilities` (string[]), `sectorsServed` (string[]), `approach` (string[]).
   - `Testimonial`: `quote`, `name`, `role`.
   - `SiteConfig`: as in architecture, plus `testimonials: Testimonial[]` and `clientNames: string[]`.

2. Projects: `content/projects.ts`
   - Export `projects: Project[]`. Copy `overview`, `scope`, `brief` and `process` **verbatim** from `context/source/Prolinks_Project_Portfolio.pdf`. They map to the headings "Location and Project Type", "Prolinks' Role and Scope of Work", "The Brief or Challenge" and "Design and Construction Process". `title` is the page heading, `subtitle` is the green subheading, and `location` is the line under it before any "|".
   - Set these values exactly. Anything not stated in the PDF is `"unconfirmed"` or `null`:

   | slug | sector | status | year | funding | roles |
   |---|---|---|---|---|---|
   | wings-of-shelter | residential | unconfirmed | null | — | Architectural design, Statutory approvals |
   | fedpoly-ede-civil-engineering-lab | institutional | unconfirmed | null | TETFund | Prime Consultant, Architectural design, Project management, Construction supervision |
   | hallmark-university | institutional | unconfirmed | null | Private development | Building contractor |
   | hoslad-office-building | commercial | unconfirmed | null | — | Architectural design, Statutory approvals, Construction |
   | sidi-ayokas-place | commercial | unconfirmed | null | — | Architectural design, Construction, Project management |
   | bells-lecture-theatre | institutional | completed | 2022 | — | Building contractor |
   | bells-chemical-laboratory | institutional | completed | 2024 | — | Building contractor |
   | unilorin-faculty-of-law | institutional | completed | 2023 | TETFund | Prime Consultant, Architectural design, Project management, Construction supervision |
   | westgate-mall | commercial | unconfirmed | null | — | Architectural design, Statutory approvals, Construction, Project management |
   | casa-victoria | residential | ongoing | 2026 | — | Architectural design, Statutory approvals, Construction, Project management |
   | mr-biggs-akobo | commercial | unconfirmed | null | — | ["TODO"] |

   - `featured: true` for sidi-ayokas-place, unilorin-faculty-of-law, casa-victoria, hallmark-university and bells-chemical-laboratory. All others are `false`.
   - mr-biggs-akobo: `title: "MR Biggs Akobo"`, `location: "Akobo"`. `subtitle`, `overview`, `scope`, `brief` and `process` are all `"TODO"`.

3. Company and team: `content/company.ts`, `content/team.ts`
   - Copy verbatim from `context/source/About_Prolinks_and_Team_Profiles.pdf`:
     - `tagline`: "Building with Purpose. Delivering with Precision."
     - `strapline`: "Integrated Design. Construction. Project Delivery."
     - `capabilities`: the 5 items in "Our capabilities span…"
     - `sectorsServed`: the 5 sectors in "involvement in…"
   - `team`: 4 members, ordered founder first, then Abiola Adekola, Mariam Atinuke Abdulsalam and Yahaya A. Abdulfatai. Copy the bios, qualifications, responsibilities and selected experience verbatim. **Leave out the COREN registration number.**

4. Site config: `content/site.ts`
   - Set `phone`, `whatsapp`, `email` and `address` to `"TODO"`, and `socials` to `[]`.
   - `whatsappMessage`: `"Hello Prolinks, I'd like to discuss a project."`
   - `flags: { showTestimonials: false, showClientLogos: false }`, `testimonials: []`, `clientNames: []`.

5. Helpers: `lib/content.ts`, `lib/projects.ts`
   - `lib/content.ts`: `isTodo(value: unknown): boolean`. It returns true for `"TODO"`, or for an array whose only element is `"TODO"`.
   - `lib/projects.ts` parses every content file with its schema at module scope, so a bad value fails the build. It also asserts that the slugs are unique and that their set equals `ProjectSlug.options`. It exports:
     - `getProjects()`, sorted by `number`
     - `getProject(slug)`
     - `getProjectsBySector(sector)`
     - `getProjectsByStatus(status)`
     - `getFeaturedProjects()`
     - `getRelatedProjects(slug, count = 3)`: same sector first, then by `number`, excluding the slug itself
     - `getCompany()`, `getTeam()`, `getSiteConfig()`

## Scope Limits

- Don't add media fields, images or curation yet (spec 03).
- Don't render content or change `app/page.tsx` (specs 07+).
- Don't build contact link helpers (spec 05).
- Don't paraphrase, summarize or "improve" PDF copy. Don't add years, statuses, clients or stats the PDF doesn't state.
- Don't invent the MR Biggs description, testimonials or client names.
- Don't create a second place for copy. All facts go in `content/`.
- No dependencies beyond `zod`.

## Notes

- Read `context/architecture-context.md` (Content Model, Project Slugs) and `context/source/*.pdf` first.
- PDF text may contain curly quotes and em dashes. Keep them as they are.
- Record any typo fix, and each assumption already in the tracker's Open Questions (Wings location, Bells lab mapping), in the tracker under this spec's Completed entry.
- Update `context/progress-tracker.md` when done, and tick 02.

## Check When Done

- `npx tsx -e "import('./lib/projects.ts').then(m => console.log(m.getProjects().map(p => p.slug).join('\n')))"` prints the 11 slugs in order.
- Changing any `sector` to an invalid value makes `npm run typecheck` fail, and makes the `tsx` command above throw a `ZodError` (try it, then revert). Build-time failure through pages starts in spec 07, when pages import `lib/projects.ts`.
- `getRelatedProjects("westgate-mall")` returns 3 projects and never includes `westgate-mall`.
- Spot-check: `bells-chemical-laboratory.process` matches the PDF paragraph exactly.
- `grep -rn "R.58897" content` finds nothing.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
