Import the 11 existing projects into Sanity: their copy from `content/projects.ts`, and their curated, already-processed media from `content/media.generated.json` and `public/media/`. After this spec, the Studio shows all 11 projects exactly as the site shows them today.

The site does not change in this spec. It still reads `content/` and `public/media/` until spec 24, so nothing is deleted here.

## What to Install

- Nothing. The script runs with `npx sanity exec … --with-user-token` from `studio/`. It uses the owner's logged-in Sanity session through `getCliClient()` from `sanity/cli`, so **no write token is created or stored**.

## Implementation

1. Fix the hero limit in the Studio (correction to spec 22)
   - `scripts/media/build-images.ts` allows **1–5** hero images (`ROLE_LIMITS.hero`), and `sidi-ayokas-place` has 5 (4 slides plus the home-only `hero-cutout`). Spec 22 wrongly set 1–4.
   - In `studio/schemaTypes/project.ts`, set `heroImages` to `min(1).max(5)` and the title to "Hero images (1–5)". Update the matching line in `22-cms-studio.md`.

2. Import script: `studio/scripts/import-projects.ts`
   - Run with `npm run import` in `studio/`: `sanity exec scripts/import-projects.ts --with-user-token --`. Flags after `--`:
     - `--dry-run`: validate and print the plan, with no uploads or writes
     - `--force`: replace projects that already exist in Sanity
   - Inputs (read only, never modified):
     - copy: `../../content/projects.ts` (the `projects` array), parsed with `ProjectSchema`
     - media: `../../content/media.generated.json`, parsed with `GeneratedMediaSchema`
     - files from `../../public/`. For an image, use the **last** `srcset` entry, which is the largest WebP (≤ 2048 px, already EXIF/GPS-free). For a video, use `src` (MP4) and `poster` (WebP).
   - Never read `media-source/`: those raw files can carry GPS.

3. Check everything before uploading. If any check fails, upload and write nothing.
   - Every project slug has exactly 1 `cover` and 1–5 `hero` entries.
   - Each project has ≤ 12 `design`, ≤ 12 `progress` and ≤ 2 `video` entries.
   - Every `alt` is 10–200 characters, and every `name` is kebab-case and unique within its project.
   - Every file exists on disk.
   - Every video file is `video/mp4` and ≤ 25 MB.
   - `number` values are unique.
   - These are the same rules as the Studio, so imported documents validate there. Images under 1280 px wide (23 today) are fine: the Studio only warns.

4. Upload assets
   - Images: `client.assets.upload("image", stream, { filename: "<name>.webp", preserveFilename: false, extract: ["lqip"] })`. Posters are uploaded the same way.
   - Videos: `client.assets.upload("file", stream, { filename: "<name>.mp4", contentType: "video/mp4", preserveFilename: false })`.
   - Sanity deduplicates by content hash, so a re-run reuses the existing asset and stores no duplicate.
   - Upload one file at a time and log progress. There are 146 manifest entries (143 images and 3 videos), which make 149 files (the videos add 3 posters), about 52 MB.

5. Build one `project` document per slug
   - `_id`: `project-<slug>`, not `project.<slug>` as in the plan. Sanity treats an id with a `.` as a private path, so the public dataset would not serve it.
   - Copy fields are copied as they are:
     - `title`, `subtitle`, `sector`, `status`, `location`, `roles`, `overview`, `scope`, `brief`, `process`, `featured`, `number`
     - `slug: { _type: "slug", current: <slug> }`
     - `funding` and `year` only when set (no `null` fields)
   - Media, each item `{ asset: { _ref }, alt, name }`, in manifest `order`:
     - `cover`: `projectImage`
     - `heroImages`: `heroImage[]`. `homeOnly: true` only for `hero-cutout`, which replaces `HOME_ONLY_MEDIA` in `lib/project-media.ts`.
     - `designImages` and `progressImages`: `projectImage[]`
     - `videos`: `projectVideo[]`, with `file` and `poster`
   - Each array item's `_key` is its `name` (unique within the project and stable across re-runs).
   - No hotspot or crop is set, so the site's framing is unchanged.

6. Write
   - Default: `createIfNotExists`. A project already in Sanity is skipped and reported, so a re-run never overwrites edits made in the Studio.
   - `--force`: `createOrReplace`. Print a warning first that edits made in the Studio for those projects will be lost.
   - One transaction per project. Documents are written as published, not drafts.
   - Summary: assets uploaded, assets reused, projects created, skipped and replaced, total MB.

7. Parity check: `studio/scripts/verify-import.ts` (`npm run import:verify`)
   - Fetch all `project` documents with GROQ. Asset fields resolve to `asset->{ url, metadata { dimensions } }`.
   - Compare with `content/projects.ts` and `content/media.generated.json`:
     - same slugs
     - same copy and media fields, in the same order
     - the same `homeOnly` flag
     - each image's dimensions match the manifest's `width` / `height`
   - Print every mismatch and exit non-zero if there is one.
   - Spec 24 runs this again before it deletes the old files.

8. Scripts in `studio/package.json`
   - `"import": "sanity exec scripts/import-projects.ts --with-user-token --"`
   - `"import:verify": "sanity exec scripts/verify-import.ts --with-user-token"`

## Scope Limits

- No site changes: `lib/`, `components/`, `app/`, `content/` and `public/media/` stay as they are.
- Don't delete or edit `content/projects.ts`, `content/media-curation.ts`, `content/media.generated.json` or anything in `public/media/` (spec 24 retires them).
- Never read or upload from `media-source/`.
- No write token in any file. No webhook (spec 25).
- Company, team and site copy are not imported.

## Check When Done

- `npm run import -- --dry-run` passes every check and prints 11 projects, 146 media entries and 149 files, with nothing written.
- `npm run import` reports 11 created and 0 failed.
- A second `npm run import` reports 11 skipped, and no new assets in the Sanity dataset's asset count.
- `npm run import:verify` exits 0.
- In the Studio:
  - all 11 projects are listed in `number` order
  - each opens with no validation errors (warnings for small images are expected)
  - `sidi-ayokas-place` shows 5 hero images with `hero-cutout` marked "Home page only", and 2 videos that play
- An unauthenticated GROQ query to the public API (`https://<projectId>.apicdn.sanity.io/v<API_VERSION>/data/query/production?query=count(*[_type=="project"])`) returns 11.
- `npm run typecheck` and `npm run build` pass in `studio/`. Root `typecheck`, `lint` and `build` still pass, and `git status` shows no change under `content/` or `public/`.
