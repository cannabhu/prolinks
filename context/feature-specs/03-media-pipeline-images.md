Build the image pipeline:
- raw files in `media-source/<slug>/` are converted (HEIC), thumbnailed for curation, and curated into `content/media-curation.ts`
- they are then turned into responsive WebP with blur placeholders in `public/media/<slug>/`, plus `content/media.generated.json`
- `lib/media.ts` and `components/ui/media-image.tsx` serve them.

Video is handled in spec 04.

## What to Install

- `sharp` (dev dependency)
- `tsx` and `zod` are already installed (specs 01–02). macOS `sips` is built in.

## Implementation

1. Curation schema: edit `types/content.ts`
   - Add `CuratedMediaSchema`: `{ file: string, name: string (kebab-case, unique per slug), role: MediaRole, alt: string, order: int }`. `file` is relative to `media-source/<slug>/`.
   - Add `GeneratedMediaSchema`: `{ slug, name, role, width, height, blurDataURL, alt, order, srcset: { w: 640|1280|2048, src: string }[], poster?: string, src?: string }`.

2. HEIC conversion and thumbnails: `scripts/media/prepare.ts` (`npm run media:prepare`)
   - Convert each `*.heic` / `*.HEIC` (17 files, all in `sidi-ayokas-place`) with `sips -s format jpeg -s formatOptions 90 <in> --out .media-cache/converted/<slug>/<basename>.jpg`. Use `execFile` with an argument array, never a shell string, because filenames contain spaces and commas.
   - Write a 480px-wide JPEG thumbnail for every image in `.media-cache/thumbs/<slug>/<original-filename>.jpg`. Images are `jpg`, `jpeg`, `png` and converted HEIC, matched case-insensitively. Use sharp `.rotate()` to apply EXIF orientation.
   - **Never write into `media-source/`.** `.media-cache/` is already gitignored.

3. Curation: `content/media-curation.ts`
   - Export `mediaCuration: Record<ProjectSlug, CuratedMedia[]>`. Fill it in by viewing the thumbnails from step 2.
   - Each slug gets:
     - exactly 1 `cover`, the strongest exterior image
     - 1–4 `hero` images
     - up to 12 `design` images (3D renders or finished-building photos)
     - up to 12 `progress` images (on-site construction photos)
   - Skip:
     - near-duplicates (for example `DSC01713-a.JPG` and `DSC01713-b.JPG`)
     - screenshots and UI captures (for example `hallmark ui.PNG`, `Westgate Area capture.png`)
     - blurry, dark or people-centric shots.
   - A HEIC source is referenced by its original filename. The script resolves it to `.media-cache/converted/`.
   - `alt` describes only what is visible ("3D render of the front elevation", "Blockwork and scaffolding during construction"). Never state facts that aren't in `content/projects.ts`.
   - Leave `video` entries for spec 04.

4. Image build: `scripts/media/build-images.ts` (`npm run media:images`)
   - Validate the curation with Zod. Fail if a slug lacks exactly one `cover`, if a `file` is missing, or if a `name` is duplicated.
   - For each entry, use sharp: `.rotate()`, then resize to widths 640, 1280 and 2048 (`withoutEnlargement: true`, `fit: "inside"`), then `.webp({ quality: 74, effort: 5 })`.
     - Output to `public/media/<slug>/<name>-<w>.webp`.
     - Do not call `.withMetadata()`. Stripping EXIF removes phone GPS data.
     - Skip an output if it is newer than its source.
   - Blur: resize to 16px wide, encode as WebP at quality 40, and store it as a `data:image/webp;base64,…` `blurDataURL`.
   - Process files one at a time. Some sources are 15360px wide, so avoid running them in parallel. Raise `limitInputPixels` only if a file fails.
   - Write `content/media.generated.json`. Merge rather than overwrite: keep existing `video` entries. Sort by slug, then role, then `order`.
   - Print a summary: processed, skipped, failed, and total output MB.
   - In `package.json`, `media:images` runs `media:prepare` first.

5. Media helpers: `lib/media.ts`
   - Parse the manifest with `GeneratedMediaSchema` at module scope. Export:
     - `getMedia(slug, role?)`, sorted by `order`
     - `getCover(slug)`, which throws if missing
     - `getHeroImages(slug)`

6. Image component: `components/ui/media-image.tsx` (server component)
   - Props: `{ media: GeneratedMedia; sizes: string; priority?: boolean; className?: string }`.
   - Renders a plain `<img>` with:
     - `srcSet` built from `media.srcset`
     - `src` set to the 1280 file
     - `width` and `height` set to the intrinsic size
     - `alt` set to `media.alt`
     - `decoding="async"`
     - `loading="lazy"`, unless `priority`, in which case use `fetchPriority="high"`
     - an inline `style` whose `backgroundImage` is the `blurDataURL`, with `background-size: cover`.
   - Add one `// eslint-disable-next-line @next/next/no-img-element` comment with the reason, as `code-standards.md` requires.

7. Verification on the preview page: edit `app/page.tsx`
   - Below the token swatches, add a grid of the 11 covers via `getCover` and `MediaImage` (`sizes="(min-width:768px) 33vw, 100vw"`). This is temporary and is replaced in spec 07.

## Scope Limits

- Don't process video or install ffmpeg (spec 04).
- Don't build galleries, sliders or the lightbox (specs 08, 14, 15).
- Never modify, rename or delete files in `media-source/`.
- Don't use `next/image` or the Vercel image optimizer. Keep one image path (`media-image.tsx`).
- Don't hand-edit `content/media.generated.json`.
- Don't put facts in `alt` text that aren't in `content/`.
- No dependencies beyond `sharp`.

## Notes

- Read `context/architecture-context.md` (Storage Model) and `context/code-standards.md` (Content and Media, Scripts) first.
- Folder names were cleaned during setup, but filenames still contain spaces, commas and parentheses. Quote paths carefully.
- Curation is an editorial judgment. In the tracker, record the counts per slug and list the projects with weak media (for example `hoslad-office-building` has only 3 files) so the owner can review them.
- Update `context/progress-tracker.md` when done, and tick 03.

## Check When Done

- `npm run media:images` completes with 0 failures. A second run reports everything as skipped.
- Every slug has exactly 1 `cover` in `content/media.generated.json`. `getCover("mr-biggs-akobo")` works.
- `find public/media -name "*-2048.webp" -size +450k` returns nothing, or each result is listed and justified in the tracker. `du -sh public/media` is under 150 MB.
- `exiftool` or `sips -g all` on an output shows no GPS data.
- `/` shows 11 covers. Each blur placeholder appears before the image loads (check with network throttling).
- `git status` shows no files from `media-source/` or `.media-cache/`.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
