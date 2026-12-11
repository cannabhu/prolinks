# Development Workflow

## Approach

Build this project incrementally using a spec-driven workflow. Context files define what to build, how to build it, and the current state of progress. Always implement against these specs. Do not infer or invent behavior.

## Scoping Rules

- Work on one feature spec at a time, in numeric order (`context/roadmap.md`).
- Prefer small, verifiable increments over large speculative changes.
- Do not combine unrelated system boundaries in a single step. For example, don't mix media pipeline work with page UI.

## When To Split Work

Split a step if it combines:

- build-time pipeline changes and UI changes
- content-model changes and new page sections
- more than one page's sections
- behavior not clearly defined in the context files

If a change cannot be verified end to end quickly (`npm run dev` and a look in the browser, or one script run), the scope is too broad. Split it.

## Handling Missing Requirements

- Do not invent product behavior, facts, numbers, dates, names, testimonials or client logos.
- If a requirement is ambiguous, resolve it in the relevant context file before implementing.
- If a requirement is missing, add it to Open Questions in `progress-tracker.md` before continuing.
- If a spec assumes a file, helper or component that does not exist, adapt minimally and record the deviation in the tracker.
- Values only a human knows (phone, WhatsApp, email, address, logo, headshots, project status or year, domain) stay as `TODO` in `content/site.ts` or the relevant content file, and are flagged in the tracker.

## Protected Areas

- `content/cms.generated.json` is written only by `npm run cms:pull`. Never edit it by hand: change the content in the Studio.
- `content/media.generated.json` (legacy) is written only by `npm run media:images` / `npm run media:video`. Never edit it by hand.
- `media-source/` is read-only input. Never modify, rename or delete raw files.
- `context/source/` and `context/design-templates/` are reference material. Never edit them.

## Keeping Docs In Sync

Update the relevant context file whenever implementation changes:

- architecture or boundaries
- the content model or shared names (slugs, `Sector`, `ProjectStatus`, `MediaRole`)
- tokens or UI patterns
- code conventions
- feature scope

After such a change, search all context files for the old term so none contradict the new reality. Progress must reflect what is actually built, not what was intended.

## Before Moving To The Next Unit

1. Every item in the spec's "Check When Done" passes.
2. No invariant in `architecture-context.md` was violated.
3. `progress-tracker.md` is updated, including the header fields.
