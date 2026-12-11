Build the video pipeline:
- install ffmpeg
- make contact sheets so clips can be curated by eye
- add curated `video` rows to `content/media-curation.ts`
- transcode them to small web MP4s with WebP posters in `public/media/<slug>/`
- merge them into `content/media.generated.json`

This spec adds no player UI. Spec 16 builds it.

## What to Install

- ffmpeg (includes ffprobe) via Homebrew: `brew install ffmpeg`. This is a system tool, not an npm dependency.
- No new npm packages. `sharp`, `tsx` and `zod` are already installed (specs 01–03).

## Implementation

1. Install ffmpeg
   - Run `which ffmpeg ffprobe`. If either is missing, run `brew install ffmpeg` (ask the user first, since it is a large install). Confirm `ffmpeg -encoders | grep libx264` lists libx264.
   - Record the installed ffmpeg version in the tracker.

2. Schema: edit `types/content.ts`
   - Add an optional `clip: z.object({ start: z.number().nonnegative(), seconds: z.number().positive() }).strict()` to `CuratedMediaSchema`. It is used only by `video` rows and trims the source in seconds.
   - Don't change `GeneratedMediaSchema`. A video entry uses the fields it already has:
     - `src`: `/media/<slug>/<name>.mp4`
     - `poster`: `/media/<slug>/<name>-poster.webp`
     - `srcset`: `[]`
     - `width` / `height`: the output video size
     - `blurDataURL`: made from the poster

3. Share manifest code (small refactor of spec 03)
   - Create `scripts/media/manifest.ts`. Move into it, unchanged in behavior, `exists()`, `roleRank` / `sortManifest()` and the manifest reading from `scripts/media/build-images.ts`. Export:
     - `readManifest(): Promise<GeneratedMedia[]>`
     - `writeManifest(entries)`, which sorts and writes with a trailing newline
   - `build-images.ts` imports them and must behave exactly as before. Re-run `npm run media:images` and confirm it reports 0 processed and everything skipped.

4. Contact sheets for curation: `scripts/media/prepare-video.ts` (`npm run media:video-prepare`)
   - For every `*.mp4` (case-insensitive, 15 files in 3 slugs) in `media-source/<slug>/`, run `ffprobe` and write `.media-cache/video-info.json`: slug, file, duration, width, height, fps, size in MB and whether it has audio.
   - For each clip, write 4 frames at 10%, 35%, 60% and 85% of its duration as 480px-wide JPEGs to `.media-cache/video-thumbs/<slug>/<file-without-extension>-<1..4>.jpg`. Use `ffmpeg -ss <t> -i <file> -frames:v 1 -vf scale=480:-2`.
   - Use `execFile` with argument arrays, never shell strings. Filenames contain spaces. Never write into `media-source/`.

5. Curation: edit `content/media-curation.ts`
   - Extend the row helper so a row may have an optional fifth element `clip` (`{ start, seconds }`). Existing image rows must not change.
   - Choose clips by viewing the thumbnails and `video-info.json`. Candidates:
     - `sidi-ayokas-place/Ogundana drive walkthrough.mp4`
     - `wings-of-shelter/testt.mp4`
     - the best 1–2 clips each from `sidi-ayokas-place` and `bells-chemical-laboratory`
   - Limits: at most 2 `video` rows per slug and 3–5 in total. Each row has a unique `name`, a kebab-case slug-style name, an `alt` that describes only what is visible, and a `clip` if the source runs over about 45 seconds.
   - Skip clips that show identifiable people, readable signs or plaques with facts that aren't in `content/`, or very shaky or dark footage. List what was skipped and why in the tracker.

6. Video build: `scripts/media/build-video.ts` (`npm run media:video`)
   - Take the `role === "video"` rows from `mediaCuration`. Fail early if a source is missing or if a `name` is duplicated within a slug.
   - Encode to `public/media/<slug>/<name>.mp4` with `execFile("ffmpeg", […])`:
     - trim with `-ss <start> -t <seconds>` before `-i` when `clip` is set
     - `-an`
     - `-map_metadata -1`
     - `-c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -movflags +faststart`
     - `-vf "scale='if(gt(iw,ih),min(1280,iw),min(720,iw))':-2"`. This caps the long edge at 1280px. Don't upscale, and never go above 1080p.
     - add `fps=30` to the filter chain only when the source is above 30 fps
     - leave ffmpeg's default autorotate on, so phone portrait clips keep the right orientation
   - Size budget: 8 MB per file. Start at `-crf 28`, and if the output is over 8 MB, retry at 31, then 34. If it is still over, fail with a message that says to add or shorten `clip`. Don't relax the budget.
   - Poster: extract one frame at about 30% of the output duration to `.media-cache/`, then use sharp to write `public/media/<slug>/<name>-poster.webp` at 1280px wide (`withoutEnlargement`), quality 74. Make the blur as in `build-images.ts` (16px wide, quality 40).
   - Read `width`, `height` and duration from the **output** with `ffprobe`. Never from the source.
   - Skip an encode if the output is newer than its source. A `--force` argument re-encodes everything, because `clip` or settings changes aren't detected by mtime.
   - Merge into the manifest: `readManifest()`, drop all existing `video` entries, add the new ones, then `writeManifest()`. Image entries are untouched. If any encode fails, don't write the manifest.
   - Print a summary: encoded, skipped, failed, each file's MB and seconds, and total video MB. Warn about `.mp4` files in `public/media/` that no manifest entry references (don't delete them).
   - In `package.json`, add `media:video`: `tsx scripts/media/build-video.ts`, and `media:video-prepare`.

7. Helper: edit `lib/media.ts`
   - Add `getVideos(slug): GeneratedMedia[]`, which returns `getMedia(slug, "video")`. Don't change the other exports.

8. Temporary check on the home page: edit `app/page.tsx`
   - Under the cover grid, add a grid with one `<video controls muted playsInline preload="metadata" poster={…}>` for each video entry, with the project title and the file size. This is replaced in spec 07.

## Scope Limits

- Don't build the video player, the project video section or related-work UI (spec 16).
- Don't autoplay, loop or add custom controls. The `<video>` in the preview uses native controls.
- Don't keep audio. Strip it and the metadata, which can include GPS.
- Don't use a video host, HLS or adaptive streaming, or add a GIF or WebM pipeline.
- Don't change image outputs or behavior. The only edit to `build-images.ts` is the extraction in step 3.
- Never modify, rename or delete files in `media-source/`. Don't hand-edit `content/media.generated.json`.
- Don't put facts in `alt` text that aren't in `content/`.
- No new npm dependencies.

## Notes

- Read `context/architecture-context.md` (Storage Model) and `context/code-standards.md` (Scripts), then `scripts/media/build-images.ts` and `scripts/media/shared.ts`, and reuse `isFresh`, `ROOT` and the path constants.
- `getMedia(slug)` without a role now also returns videos, whose `srcset` is empty. Components must not pass a video entry to `MediaImage`. Spec 16 must use `getVideos`.
- Raw clips are up to 108 MB, so encoding takes minutes. Process one file at a time and log progress.
- If a clip can't reach 8 MB even after trimming, tell the user instead of raising the budget.
- Update `context/progress-tracker.md` when done: tick 04, add the clips chosen and skipped, their sizes, the ffmpeg version, and any deviation. Also update `architecture-context.md` → Storage Model if the video fields differ from this spec.

## Check When Done

- `ffmpeg -version` works, and `npm run media:video-prepare` writes `.media-cache/video-info.json` with all 15 clips.
- `npm run media:video` finishes with 0 failed. A second run encodes 0 and skips all.
- Every `public/media/**/*.mp4` is 8 MB or smaller and has no audio stream (`ffprobe -show_streams` lists only video), codec `h264`, pixel format `yuv420p`, and its long edge is 1280px or less.
- `faststart` is applied for each file. `ffprobe -v trace <file> 2>&1 | grep -m1 -E "type:'(moov|mdat)'"` shows `moov` first.
- `ffprobe -show_format` on an output shows no GPS or location tags.
- `content/media.generated.json` has one `video` entry per chosen clip, with `src`, `poster`, empty `srcset` and the output `width` / `height`. All image entries are unchanged (`git diff` shows only added entries).
- `npm run media:images` after the refactor reports 0 processed and everything skipped.
- `/` shows each video with its poster, and it plays with native controls in a real browser, including one portrait clip in the right orientation.
- `git status` shows nothing from `media-source/` or `.media-cache/`.
- `npm run build`, `npm run typecheck` and `npm run lint` pass.
