Give Prolinks staff what they need to add portfolios safely, and give the developer a check for what they upload.

- A content audit (`npm run cms:audit`) that flags problems in published content:
  - photos and videos that carry GPS location
  - files that are too small or too large
  - image picks in code that no longer resolve
  - unused assets
- A clean-up script in the Studio package (`npm run assets:prune`) that deletes unused assets, so a replaced photo with location data stops being public.
- A Studio check that blocks publishing a photo that carries GPS location.
- An editor guide for staff: `docs/editor-guide.md`.

**Change from the roadmap:** the publish webhook (Sanity → host deploy hook) moves to spec 26. It needs the host's deploy hook URL, and the host is chosen in spec 26. Everything here depends only on spec 24.

> **Status (2026-12-11):** built; the automatic checks pass (results in `progress-tracker.md`). The owner's end-to-end GPS test in the Studio and the guide's read-through are left.
>
> Deviations made while building:
> - exifr can't read WebP (the "WebP" in What to Install was wrong). `scripts/cms/gps.ts` takes the `EXIF` chunk out of a WebP itself and hands the TIFF block to exifr. It also searches XMP text for GPS in any image format.
> - Only JPEG is read from its first 256 KB. Every other format is downloaded whole: WebP keeps EXIF after the image data, and HEIC can point anywhere.
> - MP4 location is searched only inside the `moov` box (metadata, never compressed media), for the `©xyz` and `loci` boxes and the Apple location key. This avoids chance matches in the video stream.
> - One shared detector, `scripts/cms/gps.ts`, is used by the audit and by the Studio (which imports it from the repo root, as it does `types/content-values.ts`). So `exifr` is installed only at the root, not in `studio/`.
> - exifr's ESM build (which Vite uses) has only named exports, and its UMD build (which Node uses) has only a default export. `gps.ts` takes `gps` from whichever one is present.
> - An unused file that carries GPS is a **warning**, not info: it is still public.
> - New `scripts/cms/client.ts`: the project, dataset and query helper moved out of `pull.ts` so the audit shares it. `cms:pull`'s behavior and output are unchanged.
> - HandBrake 1.10+ copies location in "Passthru Common Metadata" (Summary tab). The guide says to turn it off.

## Why GPS matters (verified 2026-12-11)

- Sanity keeps every uploaded file as it is, and the CDN serves it byte-for-byte.
- Asking for the plain asset URL with an `Accept` header that includes the file's own type returned the original bytes: the sha1 matched the asset's `sha1hash`.
- So any EXIF location in a staff phone photo is public as soon as the photo is uploaded, even if it is never published. Anyone can find the plain URL by removing the query string from an image URL on the site.
- The site's `srcset` URLs are resized copies. Whether resizing strips EXIF is not verified yet; Check When Done covers it. The original is the leak either way.
- The Studio stores only `lqip` metadata (spec 22), so Sanity never extracts or shows the location. The bytes still carry it.

## What to Install

- Root `devDependencies`: `exifr@^7`, used only by `scripts/cms/audit.ts`. It is MIT licensed and its last release was 2022; it is stable and reads JPEG, HEIC, TIFF, PNG and WebP. Read its README for the GPS-only parse options before use.
- `studio/` `dependencies`: `exifr@^7`, for the Studio check (step 3). The owner runs the install there if the session can't.

## Steps

1. Audit: `scripts/cms/audit.ts` (`npm run cms:audit`)
   - Script: `"cms:audit": "npm run cms:pull && tsx --env-file-if-exists=.env.local scripts/cms/audit.ts"`.
     - It runs on demand: before a deploy, after editors add content, or monthly. It is not part of `prebuild`, so a slow or failed download never blocks a deploy.
   - Reads, with no token, as `pull.ts` does: the snapshot `content/cms.generated.json`, plus one query for every `sanity.imageAsset` and `sanity.fileAsset` (`_id`, `url`, `mimeType`, `size`, `sha1hash`, and whether a published document references it).
   - **Errors** (exit 1):
     - GPS in a referenced image.
       - Fetch the first 256 KB of the original with an HTTP Range request and `Accept: <the asset's mimeType>`, so the CDN returns the original bytes and not a converted copy. Parse it with `exifr` for GPS only.
       - If the format keeps EXIF later in the file (HEIC, or when `exifr` finds no EXIF block in the first 256 KB), fetch the whole file.
     - GPS in a referenced video.
       - Download the MP4 (25 MB or less). Search it for the QuickTime `©xyz` atom and the `com.apple.quicktime.location.ISO6709` key.
     - A video over 25 MB or not `video/mp4`. The Studio blocks this, but API writes can skip Studio validation.
   - **Warnings:**
     - An image narrower than 1280 px.
     - A pick in `content/home.ts`, `content/about.ts` or `content/seo.ts` that doesn't resolve to an image. Name the pick and what the build falls back to, with the same wording as `getMediaPick`.
     - A previous-work tile that `getPreviousWorkTiles` would skip, with the reason.
     - Alt text under 10 characters, or alt text that repeats the image name (for example `front-elevation`).
   - **Info:**
     - Assets that no published project uses: count, total size, and whether any of them carry GPS. These may be in drafts, which the public API can't see.
     - Free plan use: total asset size against 100 GB, and the document count against 10,000. Warn above 80% of either.
   - Each finding names the project, the field and the image `name`, and how to fix it. For GPS: "Replace it in the Studio with a copy without location (see the editor guide), publish, then run `npm run assets:prune -- --delete` in `studio/`."
   - **Cache:** an asset's content never changes for its id, so the GPS result for each asset id is kept in `.cms-audit-cache.json` (gitignored), and each asset is downloaded once. `--fresh` ignores the cache.
   - **Output:** a short summary first (projects, images, videos, errors, warnings), then the findings grouped by project.

2. Clean-up: `studio/scripts/prune-assets.ts` (`npm run assets:prune`)
   - Runs with `sanity exec --with-user-token`, so it sees drafts and release versions, which the public API can't.
   - **Dry run by default:** it lists every image and file asset that no document references, in any perspective (published, drafts and versions), with its size and upload date. `--delete` deletes them.
   - It skips assets uploaded in the last 24 hours, so a photo an editor uploaded but hasn't attached yet is never removed. `--min-age-hours <n>` changes the window.
   - Sanity refuses to delete an asset that is still referenced. Report any such refusal and carry on.
   - This file stays after spec 24 Phase B, which deletes only the import scripts. Remove `prune-assets.ts` from spec 24's Phase B list.

3. Studio check: block GPS photos before publishing
   - In `studio/schemaTypes/validation.ts`, add `rejectGps(value)`:
     - It reads the asset's `url` and `mimeType` with the validation context's client.
     - It fetches the first 256 KB with Range and `Accept: <mimeType>`, as in step 1.
     - It returns an error: "This photo has GPS location in it. Remove the location (see the editor guide) and upload it again."
   - Use it on `projectImage`, `heroImage` and the video `poster`.
   - Cache the result per asset id in memory, so the Studio downloads each photo once per session.
   - If the fetch fails (offline), pass, and let the audit catch it. A network error must never block publishing.
   - Videos are not checked in the Studio: it would download up to 25 MB in the editor's browser. The audit covers them, and the editor guide covers turning off location for video.

4. Editor guide: `docs/editor-guide.md`
   - **Audience:** Prolinks staff who are not technical. Use plain words and short steps, and name the fields exactly as the Studio labels them (`studio/schemaTypes/`). Read the Studio labels again before writing.
   - **Sections:**
     - **Getting in:** the Studio address (the deployed `*.sanity.studio` URL; ask the owner), signing in, and who to ask for access. On the Free plan every editor is an Administrator: anyone can delete projects and invite or remove people, so take care.
     - **Add a project:**
       - Details tab: Title, Page address (generate it; it can't change after publishing), Display order, Subtitle, Sector, Status ("Unconfirmed" until known), Location, Funding, Year, Prolinks' roles, and Featured on the home page.
       - Story tab: the four sections, and when to write `TODO`.
     - **Photos:**
       - which section each photo goes in: cover, hero, design, construction progress
       - 1280 px wide or more
       - drag to reorder
       - the Name field
       - "Edit image" crop and focus point, and what they change: the share image always; the shape on the page only through the crop
       - what "Home page only" means
     - **Alt text:** what it is for (screen readers and search), with 3 good and 3 poor examples from the real projects. Describe what is in the photo, don't start with "Image of", and keep it to 10–200 characters.
     - **Turn off location before you take or send photos:**
       - iPhone: Settings → Privacy & Security → Location Services → Camera → Never. When sharing one photo: Options → turn off Location.
       - Android: the Camera app's settings → turn off location tags.
       - Check the exact menu names on a current phone of each kind before writing.
       - If the Studio says a photo has location in it, follow these steps and upload it again.
     - **Videos:**
       - 25 MB or less, MP4 only, up to 2 per project, no sound on the site.
       - Compress with HandBrake (free): a 720p preset, constant quality, audio tracks removed, "Web optimized" on, metadata not passed through.
       - Check the exact preset and option names in the current HandBrake version before writing, and test once: the result must pass `npm run cms:audit` with no GPS.
       - The poster: a still from the video, in the same shape (landscape or portrait).
     - **Publish and go live:**
       - Publish makes it final.
       - Until spec 26 adds the automatic rebuild, tell the developer, who rebuilds the site.
       - After spec 26: the site updates by itself within a few minutes.
       - Spec 26 updates this section when the webhook exists.
     - **Change or remove a project:** edit and publish again; Unpublish hides it from the site; Delete removes it. The page address of a published project can't change; to move it, make a new project and delete the old one.
     - **Images on the home page:** some home-page and share images are chosen by the developer by project and image Name. Renaming or removing those images makes the site use the project's cover instead, until the developer updates the choice. List the current picks from `content/home.ts`, `content/about.ts` and `content/seo.ts`.
     - **Help:** who to contact (owner TODO).
   - The guide is a Markdown file in the repo, so it can be shared as a link or exported. No Studio plugin, and no help pages inside the Studio.
   - In `studio/schemaTypes/media.ts`, the video field already says "see the editor guide". Add the same pointer to the alt text and image descriptions, where it helps.

5. Docs
   - `roadmap.md`: rename 25 to `25-cms-audit-and-guide` (depends on 24). Move the webhook to 26: a Sanity webhook filtered on `_type == "project"`, on create, update and delete, for published documents only, calling the host's deploy hook. Free plan: 2 GROQ webhooks.
   - `progress-tracker.md`: rename 25 in the checklist; add `.cms-audit-cache.json` to `.gitignore`.
   - `architecture-context.md` (System Boundaries): `scripts/cms/audit.ts`, `studio/scripts/prune-assets.ts`, `docs/`.
   - `code-standards.md` (Scripts): `cms:audit` and `assets:prune`.
   - `24-cms-site-integration.md`, Phase B step 9: keep `prune-assets.ts`.

## Scope Limits

- No webhook, deploy hook or host setting (spec 26).
- No changes to the site's pages, components or `lib/`, and no change to the content model or to `cms:pull`.
- The audit and the Studio check only report or block. They never edit or strip a file. Only `assets:prune -- --delete` deletes, and only assets that nothing references.
- No Studio plugins (for example a media library), no custom Studio tools, and no Mux.
- Never modify `media-source/`.

## Check When Done

- `npm run typecheck`, `npm run lint` and `npm run build` pass at the root. `npm run typecheck` and `npm run build` pass in `studio/`.
- `npm run cms:audit` on the current content:
  - 0 errors
  - the only warnings are the 23 images narrower than 1280 px, counted from the snapshot on 2026-12-11: UNILORIN 18, Hallmark 2, Westgate 2, Sidi Ayoka's 1. No alt-text warnings (none is under 10 characters or repeats its name).
  - all 11 projects are covered and 149 assets are checked
  - a second run downloads nothing (cache)
  - `--fresh` downloads again
- **GPS, end to end (the owner, with a test project in the Studio):**
  1. Upload a phone photo that has location turned on. The Studio shows the GPS error and won't publish.
  2. Remove it, and upload the same photo without location. It publishes.
  3. `npm run cms:audit` reports the first upload as an unused asset with GPS.
  4. `npm run assets:prune` (dry run) lists it, and `-- --delete` deletes it. Its plain URL then returns 404 (allow for CDN caching).
  5. With the location photo published through the API (skipping the Studio), `cms:audit` exits 1 and names it.
  6. Record whether a resized URL (`?w=640&auto=format`) of the GPS photo still carries EXIF: download it and parse it with `exifr`. Note the result in the tracker.
  7. Delete the test project and prune.
- A test MP4 with location (a phone clip of 25 MB or less, not compressed with the helper) is reported by the audit. The same clip after `npm run video:compress` is not.
- Rename a home pick's image in the Studio: the audit warns with the pick and its fallback. Rename it back.
- `assets:prune` never lists an asset that a draft uses (test: upload a photo to a draft only, then run the dry run).
- The editor guide:
  - every Studio field name in it matches the Studio
  - the iPhone, Android and HandBrake steps were checked against current versions
  - the owner has read it and confirms it is clear for staff
