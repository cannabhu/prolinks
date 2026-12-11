// Finds GPS location in an uploaded photo or video. Used by `scripts/cms/audit.ts`
// (Node) and by the Studio's publish check (`studio/schemaTypes/validation.ts`, browser),
// so it uses only `fetch`, `Uint8Array` and exifr: no Node or DOM APIs.
//
// Sanity serves an asset's original bytes when the request's `Accept` header includes the
// file's own type (verified 2026-12-11), so any location in the original is public.

import * as exifrModule from "exifr";

// exifr ships an ESM build with only named exports (used by Vite in the Studio) and a UMD
// build with only a default export (used by Node). Take `gps` from whichever is present.
const exifrGps: typeof exifrModule.gps =
  exifrModule.gps ?? (exifrModule as unknown as { default: typeof exifrModule }).default.gps;

/** JPEG keeps EXIF in an APP1 segment near the start (at most 64 KB), so this is enough. */
export const JPEG_HEAD_BYTES = 256 * 1024;

export type GpsResult = { gps: false } | { gps: true; where: string };

/** True when the first bytes are enough to find location for this type. */
export function headIsEnough(mimeType: string): boolean {
  return mimeType === "image/jpeg";
}

/**
 * Downloads the original bytes of an asset: only the head for JPEG, the whole file otherwise
 * (WebP keeps EXIF after the image data, HEIC can point anywhere, and an MP4's `moov` box is
 * often at the end).
 */
export async function fetchOriginal(url: string, mimeType: string): Promise<Uint8Array> {
  const headers: Record<string, string> = { Accept: mimeType };
  if (headIsEnough(mimeType)) headers.Range = `bytes=0-${JPEG_HEAD_BYTES - 1}`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
  return new Uint8Array(await response.arrayBuffer());
}

/** Checks the bytes of an image or an MP4 for GPS location. */
export async function findGps(bytes: Uint8Array, mimeType: string): Promise<GpsResult> {
  return mimeType.startsWith("video/") ? findVideoGps(bytes) : findImageGps(bytes, mimeType);
}

// --- Images ------------------------------------------------------------------

async function findImageGps(bytes: Uint8Array, mimeType: string): Promise<GpsResult> {
  const exif = mimeType === "image/webp" ? webpExif(bytes) : bytes;
  if (exif && (await hasExifGps(exif))) return { gps: true, where: "EXIF" };
  if (xmpHasGps(bytes)) return { gps: true, where: "XMP" };
  return { gps: false };
}

async function hasExifGps(bytes: Uint8Array): Promise<boolean> {
  try {
    const result = await exifrGps(bytes);
    return Number.isFinite(result?.latitude) && Number.isFinite(result?.longitude);
  } catch {
    // An unknown format or a truncated block: no EXIF that exifr can read.
    return false;
  }
}

/**
 * WebP (RIFF) stores EXIF in an `EXIF` chunk, a TIFF block (some writers prefix
 * "Exif\0\0"). exifr can't read WebP, but it reads that TIFF block. Returns undefined
 * when there is no EXIF chunk.
 */
function webpExif(bytes: Uint8Array): Uint8Array | undefined {
  if (ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WEBP") return undefined;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const type = ascii(bytes, offset, 4);
    const size = u32le(bytes, offset + 4);
    const start = offset + 8;
    if (type === "EXIF") {
      const chunk = bytes.subarray(start, Math.min(start + size, bytes.length));
      return ascii(chunk, 0, 6) === "Exif\0\0" ? chunk.subarray(6) : chunk;
    }
    offset = start + size + (size % 2); // chunks are padded to an even size
  }
  return undefined;
}

const XMP_GPS = /(exif:GPSLatitude|exif:GPSLongitude|<exif:GPSLatitude|drone-dji:GpsLatitude)/;

/** Location written as XMP text (any format), for files whose EXIF holds none. */
function xmpHasGps(bytes: Uint8Array): boolean {
  const text = latin1(bytes);
  const start = text.indexOf("<x:xmpmeta");
  if (start < 0) return false;
  const end = text.indexOf("</x:xmpmeta>", start);
  return XMP_GPS.test(text.slice(start, end < 0 ? undefined : end));
}

// --- Video -------------------------------------------------------------------

/**
 * MP4 / QuickTime: location is in the `moov` box, as a `©xyz` box (iPhone and Android),
 * a `loci` box (3GPP), or the `com.apple.quicktime.location.ISO6709` metadata key.
 * Only `moov` is searched: it holds metadata and tables, never compressed media, so a
 * byte pattern there is not a coincidence in the video stream.
 */
function findVideoGps(bytes: Uint8Array): GpsResult {
  const moov = topLevelBox(bytes, "moov");
  if (!moov) return { gps: false };
  const text = latin1(moov);
  if (text.includes("com.apple.quicktime.location.ISO6709")) return { gps: true, where: "QuickTime location key" };
  for (const [box, where] of [
    ["©xyz", "©xyz box"],
    ["loci", "loci box"],
  ] as const) {
    for (let at = text.indexOf(box); at >= 4; at = text.indexOf(box, at + 1)) {
      // A real box starts with its 32-bit size, just before the type.
      const size = u32be(moov, at - 4);
      if (size > 8 && size < 4096) return { gps: true, where };
    }
  }
  return { gps: false };
}

function topLevelBox(bytes: Uint8Array, type: string): Uint8Array | undefined {
  let offset = 0;
  while (offset + 8 <= bytes.length) {
    let size = u32be(bytes, offset);
    let header = 8;
    if (size === 1 && offset + 16 <= bytes.length) {
      // 64-bit size: the high 32 bits must be 0 for any file this small.
      size = u32be(bytes, offset + 12);
      header = 16;
    } else if (size === 0) {
      size = bytes.length - offset; // to the end of the file
    }
    if (size < header) return undefined;
    if (ascii(bytes, offset + 4, 4) === type) return bytes.subarray(offset + header, Math.min(offset + size, bytes.length));
    offset += size;
  }
  return undefined;
}

// --- Bytes -------------------------------------------------------------------

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

/** Each byte as one character, so offsets in the string match offsets in the bytes. */
function latin1(bytes: Uint8Array): string {
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return text;
}

function u32le(bytes: Uint8Array, at: number): number {
  return ((bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8) | ((bytes[at + 2] ?? 0) << 16) | ((bytes[at + 3] ?? 0) << 24)) >>> 0;
}

function u32be(bytes: Uint8Array, at: number): number {
  return (((bytes[at] ?? 0) << 24) | ((bytes[at + 1] ?? 0) << 16) | ((bytes[at + 2] ?? 0) << 8) | (bytes[at + 3] ?? 0)) >>> 0;
}
