Create the Sanity Studio that Prolinks staff use to add and edit portfolios (projects, photos, videos). It is a separate package in `studio/`, hosted by Sanity at `<hostname>.sanity.studio` on the Free plan.

This spec builds only the Studio and its schema. The import of the 11 existing projects is spec 23, the site reading from Sanity is spec 24, and publish → rebuild is spec 25. The site does not change in this spec.

## What to Install

- In `studio/` only (its own `package.json` and `node_modules`): `sanity@^7`, `react@^19.3.1`, `react-dom@^19.3.1`, `styled-components@^6.7.0`, plus dev `typescript`, `@types/react`, `@types/node`.
- Nothing in the root `package.json`. Sanity 7 needs React ≥ 19.3.1 and the site pins 19.3.0, so the two must not share `node_modules`.
- Node ≥ 22.21 (Sanity 7 requirement).

## Implementation

1. Shared enum values (defined once)
   - Create `types/content-values.ts` with plain `as const` arrays: `SECTORS`, `PROJECT_STATUSES`, `MEDIA_ROLES`. No imports, so the Studio can bundle it without zod.
   - `types/content.ts` builds `SectorSchema`, `ProjectStatusSchema` and `MediaRoleSchema` from them with `z.enum(...)`. Values and exported names do not change.

2. Studio package: `studio/`
   - `package.json`: `"type": "module"`, `engines.node >= 22.21`, scripts `dev` (`sanity dev`), `build` (`sanity build`), `deploy` (`sanity deploy`), `typecheck` (`tsc --noEmit`).
   - `sanity.cli.ts`: `defineCliConfig` with `api.projectId` / `api.dataset` from `SANITY_STUDIO_PROJECT_ID` / `SANITY_STUDIO_DATASET`, and `deployment.autoUpdates: true`. Let the Vite dev server read `../types/` (`server.fs.allow`).
   - `sanity.config.ts`: `defineConfig` with `structureTool` (from `sanity/structure`) and the schema. Fail with a clear message if the project id is missing. No Vision tool (editors don't need GROQ).
   - `studio/.env.example`: the two `SANITY_STUDIO_*` names. The project id is not a secret, but `.env*` stays ignored.
   - `tsconfig.json` (strict, `noUncheckedIndexedAccess`).
   - Root `tsconfig.json` excludes `studio`, and root `eslint.config.mjs` ignores `studio/**`, so the site's checks don't type-check the Studio.

3. Schema: one `project` document that mirrors `ProjectSchema`
   - Groups: Details, Story, Media.
   - Details: `title`, `slug` (from title, kebab-case, unique, cannot change once published), `number` (display order, positive integer, unique across projects), `subtitle`, `sector` (radio, `SECTORS`), `status` (radio, `PROJECT_STATUSES`, default `unconfirmed`), `location`, `funding?`, `year?` (integer), `roles` (≥ 1 string), `featured` (default false).
   - Story: `overview`, `scope`, `brief`, `process` (multi-line text, required). Each description names the matching PDF heading. Unknown values are written as `TODO`, which the site hides.
   - Media (role and limits match `scripts/media/build-images.ts` and spec 04):
     - `cover`: 1 image, required
     - `heroImages`: 1–5 images (corrected in spec 23; was 1–4); each has a `homeOnly` flag (shown only on the home page, never in the project slider; replaces `HOME_ONLY_MEDIA`)
     - `designImages`: ≤ 12
     - `progressImages`: ≤ 12
     - `videos`: ≤ 2 (the project video layout fits two), each `{ file, poster, alt, name }`
   - Every image and video has:
     - `alt` (required): describe only what is visible
     - `name` (required, kebab-case, unique across all media in the project): the stable key that `content/home.ts` and `content/seo.ts` use
   - Images: `hotspot: true`; `metadata: ["lqip"]` only, so `location` and `exif` are never stored; `storeOriginalFilename: false`. A warning (not an error) when the image is under 1280 px wide, read from the asset id.
   - Videos: `accept: "video/mp4"`, `storeOriginalFilename: false`; an error if the file is not MP4 or is over 25 MB (fetched from the asset document); the poster is required and its dimensions stand in for the video's.
   - Preview: title, location, cover.

4. Desk structure: one "Projects" list ordered by `number`.

5. Create the project (owner, one time; needs their Sanity account)
   - `npx sanity login`, then in `studio/`: `npx sanity projects create "Prolinks Portfolio" --dataset production --dataset-visibility public`.
   - Put the project id in `studio/.env` (`SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET=production`).
   - `npm run deploy -- --url <hostname>`. Invite editors with `npx sanity users invite <email> --role administrator` (Free plan has Administrator and Viewer roles only).

## Scope Limits

- No changes to how the site reads content or media.
- No import of existing projects (spec 23), no webhook (spec 25).
- No Mux, no Media Library, no Presentation or visual editing, no Vision.
- Company, team, site and home picks stay in code.

## Check When Done

- `npm run typecheck` and `npm run build` pass in `studio/`.
- Root `npm run typecheck`, `npm run lint` and `npm run build` still pass, and `types/content.ts` exports the same enum values.
- In `npm run dev` (Studio), a new project:
  - cannot be published without a cover, a hero image, alt text, a name, or the required copy
  - shows an error for a duplicate media `name`, a duplicate `number`, or a non-kebab slug
  - shows a warning for an image under 1280 px wide
  - rejects a video over 25 MB or a non-MP4 file
  - after publishing, shows an error if the slug is changed
- The deployed Studio opens at `https://<hostname>.sanity.studio` for an invited editor.
