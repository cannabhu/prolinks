Switch the site from local content and media to Sanity, then retire the local media pipeline.

- At build time, a script pulls every published project from Sanity into a Zod-validated snapshot, `content/cms.generated.json`.
- `lib/projects.ts` and `lib/media.ts` read that snapshot, so the site stays fully static and synchronous, and components barely change.
- Images and videos are served from `cdn.sanity.io`.
- When the site matches what it shows today, the old files are deleted: `content/projects.ts`, the media curation, the manifest, `public/media/` and `scripts/media/`.

The work has two phases with a checkpoint between them. **Phase B deletes files, and runs only after Phase A's checks pass and the pre-migration state is committed.**

> **Status (2026-12-11):** Phase A is built and its automatic checks pass (results in `progress-tracker.md`). **Phase B is on hold by the owner's decision:** the content is going to be moved to a production Sanity account, and the local images, `content/projects.ts`, the curation, the manifest, `scripts/media/` and `studio/scripts/` are the source for that import. Run Phase B only after the production import is done and verified.
>
> Deviations made in Phase A:
> - The old manifest schema stays as `LocalMediaSchema` / `LocalMedia`, and the 11-slug enum as `OriginalProjectSlugSchema`, for the legacy pipeline and the import. Phase B deletes them with those files.
> - The preconnect has no `crossOrigin` (step 7): the `<img>` requests are not CORS, so a CORS preconnect would not be reused.
> - The share image (step 3) uses the editor's crop and hotspot when either is set, otherwise `crop=entropy`.
> - The `/work` filter helpers moved to `lib/work-filters.ts`, so the client bundle no longer includes the content data.

## What to Install

- Root `devDependencies`: `@sanity/image-url@^2`, used only by `scripts/cms/pull.ts`. Read its README for the installed major before use (the v2 export names may differ from v1's default export).
- No `@sanity/client`. The pull is one GROQ `GET` with `fetch`. The site never imports Sanity code.
- Remove `sharp` from root `devDependencies` in Phase B. Only `scripts/media/` uses it.

## Environment

- `SANITY_PROJECT_ID` and `SANITY_DATASET` (`production`): read only by `scripts/cms/pull.ts`.
  - Locally they live in the root `.env.local`. Add both names to `.env.example`.
  - On the host they are set as build environment variables (spec 26).
- These values are public, so no token is involved: the dataset is public and only published documents are read.

## Phase A: read from Sanity

1. Pull script: `scripts/cms/pull.ts` (`npm run cms:pull`)
   - Query `https://<projectId>.api.sanity.io/v2026-12-01/data/query/<dataset>` with `perspective=published`.
     - Use the live API, not `apicdn`, so a build started by a publish webhook (spec 26) never reads a cached, stale result. That is one request per build.
   - The query asks for `project` documents ordered by `number`, with:
     - every copy field
     - `slug.current`
     - for each image (cover, hero, design, progress, video poster): `asset->{ _id, url, metadata { dimensions, lqip } }`, plus `crop`, `hotspot`, `alt`, `name` and `homeOnly`
     - for each video: `file.asset->{ url, mimeType, size }`
   - Validate the raw response with a Zod schema in `scripts/cms/schema.ts`. Fail with every problem listed when:
     - a field is missing
     - a slug or `number` is duplicated
     - a project has no cover
     - there are no projects
   - Normalize to `{ projects: Project[], media: GeneratedMedia[] }` and validate it with the schemas in `types/content.ts`:
     - `Project`:
       - Copy fields are copied as they are.
       - `funding`: a missing value or `null` becomes no key.
       - `year`: a missing value becomes `null`.
     - Image `GeneratedMedia`:
       - `slug`, `name`, `alt`, `homeOnly`
       - `role` comes from the field, and `order` is the position in the field (starting at 1)
       - `width` / `height`: the asset's dimensions **after** `crop`
       - `blurDataURL`: the `lqip`
       - `srcset` and `og`: from steps 2 and 3
     - Video `GeneratedMedia`:
       - `src`: the file URL
       - `poster`: the poster image at 1280 wide (`fit=max`, `auto=format`, `q=74`)
       - `width` / `height`: the poster's (cropped) dimensions, which match the video (checked in spec 23)
       - `blurDataURL`: the poster's `lqip`
       - `srcset`: `[]`
   - Write `content/cms.generated.json` sorted, with a trailing newline and no timestamp, so it diffs cleanly. If nothing changed, don't rewrite it.
   - It is committed (like `media.generated.json` was), so typecheck, lint and `next dev` work offline. Builds always refresh it.
   - Scripts in `package.json`:
     - `"cms:pull"`: `tsx` with the Node flag `--env-file-if-exists=.env.local`. Check that tsx passes it through; otherwise load the file in the script.
     - `"prebuild": "npm run cms:pull"`
     - `next dev` does **not** pull. Run `npm run cms:pull` to refresh locally.

2. Image URLs: the same tiers as today, built with `@sanity/image-url` from the asset plus `crop` and `hotspot`
   - Tiers 640 / 1280 / 2048. Include each tier below the image's width, plus the first tier at or above it. Portrait images (`height > width`) stop at 1280. This is the rule in `scripts/media/build-images.ts` and spec 20.
   - Each URL: `width(tier)`, `fit("max")` (never upscales), `auto("format")` (WebP or AVIF by browser), `quality(74)`.
   - `components/ui/media-image.tsx` keeps describing each file as `min(w, media.width)`, so descriptors stay true. Update only its comments.

3. Share images (OG)
   - Each image entry gets `og`: `width(1200).height(630).fit("crop")`, JPEG, `quality(82)`. It uses the hotspot when one is set, otherwise `crop("entropy")`.
   - `getOgImage()` in `lib/seo.ts` returns `media.og` for the project cover, or for the `content/seo.ts` default pick. The URL is now absolute. The rule that leaves images out of the metadata when the site URL is unknown stays as it is.

4. Types: `types/content.ts`
   - `ProjectSlugSchema`: `z.string().regex(kebab-case)` instead of the 11-value enum. `ProjectSlug` stays the exported name.
   - `ProjectSchema.number`: drop `.max(11)`.
   - `GeneratedMediaSchema`:
     - `blurDataURL` accepts any `data:image/` prefix (Sanity's LQIP is JPEG)
     - add `homeOnly: z.boolean().optional()` and `og: z.url().optional()`
     - `srcset[].src`, `src` and `poster` must be `https://cdn.sanity.io/` URLs
   - Add `CmsSnapshotSchema` (`{ projects, media }`).

5. Readers
   - `lib/projects.ts`: projects come from the snapshot. `assertSlugsMatchSchema` becomes `assertUnique`: slugs and numbers, with no fixed list.
   - `lib/media.ts`: media comes from the snapshot. All exports and signatures stay the same.
   - `lib/project-media.ts`: `HOME_ONLY_MEDIA` is replaced by `item.homeOnly`.

6. Home and SEO picks stay in code
   - `content/home.ts` and `content/seo.ts` keep their `{ slug, name }` picks. Editors can now delete or rename images, so a missing pick must not break a deploy:
     - `lib/media.ts` gets `getMediaPick(slug, name)`. If the pick is missing, it logs a build warning (`Home pick sidi-ayokas-place/hero-cutout not found: using the cover`) and falls back to that project's cover. If the project itself is gone, it falls back to the first project's cover.
     - The hero, about, stats, sector and default-share images use `getMediaPick`. `getMediaByName` (which throws) stays for code that must find its image.
     - In `getPreviousWorkTiles`, a tile whose project isn't `completed` or whose image is missing is skipped with a warning, instead of throwing.
   - Spec 25's `cms:audit` lists these warnings, so they get fixed.

7. Performance
   - In `app/layout.tsx`, add `<link rel="preconnect" href="https://cdn.sanity.io" crossOrigin="anonymous" />`, since every image is now cross-origin.
   - LCP images keep `fetchPriority="high"`.

8. Video compress helper: `scripts/video/compress.ts` (`npm run video:compress -- <file>`)
   - Reuse the ffmpeg settings from `scripts/media/build-video.ts`:
     - long edge ≤ 1280, no upscaling
     - h264 high, yuv420p, faststart
     - `-an` (no audio) and `-map_metadata -1` (strips GPS)
     - `fps=30` cap, autorotate on
   - Retry at crf 28 → 31 → 34 until the file is ≤ 25 MB (the Studio limit). Otherwise fail with "trim the clip".
   - Write `<name>-web.mp4` and `<name>-poster.jpg` (one frame at about 30%) next to the input. Never overwrite the input.
   - The helper is for the developer. The editor guide (spec 25) covers HandBrake for staff.

### Checkpoint (all must pass before Phase B)

- **Before any change in Phase A,** run `npm run build` and save the 15 prerendered pages from `.next/server/app/` (`/`, `/work`, 11 project pages, `/about`, `/contact`) to the scratchpad as the baseline.
- After Phase A:
  - `npm run cms:pull` writes 11 projects and 146 media entries.
  - `npm run typecheck`, `npm run lint`, `npm run build` and `npm run audit` pass.
  - **HTML parity:** for each of the 15 pages, the visible text, every `alt`, the number of `<img>` and the `width` / `height` of each `<img>` match the baseline. Only `src`, `srcset`, `poster` and the OG image URLs differ.
  - No built page references `/media/`. Every image URL is on `cdn.sanity.io`.
  - `npm run import:verify` (in `studio/`) still passes.
  - In a real browser: home hero, a project page (slider, gallery, lightbox), `sidi-ayokas-place` videos (no `.mp4` request before clicking play), and `/work` filters. The owner confirms.
  - Lighthouse mobile on `/`, `/work` and `/work/sidi-ayokas-place` is no worse than the spec 20 final numbers (Performance 83 / 84 / 81, LCP 4.8 / 4.5 / 5.3 s, CLS 0).
- **Commit the pre-migration state.** The repo has no commits yet. Ask the owner to make (or approve) an initial commit of the current tree before Phase B, so the deleted files stay recoverable.

## Phase B: retire the local pipeline

9. Delete
   - `public/media/`: every project folder and `og/`
   - `content/projects.ts`, `content/media-curation.ts` and `content/media.generated.json`
   - `scripts/media/`: all of it
   - the `media:*` npm scripts and the `sharp` dev dependency
   - `studio/scripts/{import-projects,verify-import,source-content}.ts`, their npm scripts and the `paths` entry in `studio/tsconfig.json` (spec 23 is done; the files stay in git history). Keep `studio/scripts/prune-assets.ts` and `npm run assets:prune` (spec 25).
   - `sharp` is still removed. Keep `exifr`: `scripts/cms/gps.ts` (the audit and the Studio check) uses it.
   - Keep the `media-source/` and `.media-cache/` lines in `.gitignore`. The raw files stay on disk, untouched.

10. Docs
    - `architecture-context.md`: update these sections:
      - Stack: content comes from Sanity through a build-time snapshot, and images and videos are served by the Sanity CDN
      - System Boundaries: `scripts/cms/`, `scripts/video/`, `studio/`
      - Storage Model and Content Model: the slug is a kebab string; `homeOnly` and `og`
      - Invariant 2: copy for the 11 original projects is from the PDF; new projects are entered by staff in the Studio
      - Invariant 3: media is served only through `lib/media.ts`, from the snapshot
      - Invariant 7: slugs can't change after publishing, enforced in the Studio
      - Project Slugs: the original 11, with new ones added in the Studio
    - `code-standards.md`: Content and Media, Scripts, and Security (the two env vars).
    - `ai-workflow-rules.md`, Protected Areas: `content/cms.generated.json` is written only by `npm run cms:pull`.
    - `progress-tracker.md`: environment variables, and tick 24.
    - Search all context files for `media.generated`, `media-curation`, `media:images`, `public/media` and `ProjectSlugSchema.options`.

## Scope Limits

- No visual or layout changes, and no new sections. Pages must match the baseline except for image URLs.
- No runtime fetching, API routes, tokens or `next/image`. The site stays fully static.
- No webhook (spec 26) or audit script (spec 25). No change to company, team or site copy, which stays in code.
- Never modify `media-source/`.

## Check When Done

- Every checkpoint item above passed before Phase B.
- After Phase B:
  - `npm run build` (which pulls first), `npm run typecheck`, `npm run lint` and `npm run audit` pass.
  - HTML parity with the baseline still holds.
  - `git grep -n "media.generated\|media-curation\|/media/og\|scripts/media"` finds nothing outside `context/feature-specs/` and the tracker's history.
  - `public/` holds no project media.
- **Editor flow, end to end:**
  1. In the Studio, create a test project (3 photos, 1 video) and publish it.
  2. `npm run build` shows `/work/<new-slug>`, in the `/work` grid, the filters and the sitemap.
  3. Delete the test project, rebuild, and it is gone.
- Rename an image used by a home pick, and the build passes with a warning that names it. Rename it back.
- `npm run video:compress -- <a raw clip>` writes an MP4 of 25 MB or less, with no audio stream and the moov atom first, plus a poster. The input is unchanged.
