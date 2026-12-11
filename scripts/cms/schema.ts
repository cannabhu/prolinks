// The shape of the GROQ result `scripts/cms/pull.ts` asks Sanity for, before it is
// normalized into `content/cms.generated.json`. Missing values come back as `null`.

import { z } from "zod";

/** The query, kept beside the schema that checks its result. */
const IMAGE = `name, alt, crop, hotspot, "asset": asset->{ _id, metadata { dimensions { width, height }, lqip } }`;

export const PROJECTS_QUERY = `*[_type == "project"] | order(number asc) {
  _id,
  title,
  "slug": slug.current,
  number,
  subtitle,
  sector,
  location,
  funding,
  status,
  year,
  roles,
  overview,
  scope,
  brief,
  process,
  featured,
  cover { ${IMAGE} },
  heroImages[] { ${IMAGE}, homeOnly },
  designImages[] { ${IMAGE} },
  progressImages[] { ${IMAGE} },
  videos[] {
    name,
    alt,
    "file": file.asset->{ url, mimeType, size },
    poster { crop, hotspot, "asset": asset->{ _id, metadata { dimensions { width, height }, lqip } } }
  }
}`;

const Text = z.string().trim().min(1);

const CropSchema = z
  .object({ top: z.number(), bottom: z.number(), left: z.number(), right: z.number() })
  .nullish();

const HotspotSchema = z
  .object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() })
  .nullish();

const ImageAssetSchema = z.object({
  _id: z.string().startsWith("image-"),
  metadata: z.object({
    dimensions: z.object({ width: z.number().int().positive(), height: z.number().int().positive() }),
    lqip: z.string().startsWith("data:image/"),
  }),
});

/** An image as stored: the asset plus the editor's crop and hotspot. */
export const RawImageSchema = z.object({
  crop: CropSchema,
  hotspot: HotspotSchema,
  asset: ImageAssetSchema,
});
export type RawImage = z.infer<typeof RawImageSchema>;

const RawNamedImageSchema = RawImageSchema.extend({
  name: Text,
  alt: Text,
  homeOnly: z.boolean().nullish(),
});
export type RawNamedImage = z.infer<typeof RawNamedImageSchema>;

const RawVideoSchema = z.object({
  name: Text,
  alt: Text,
  file: z.object({
    url: z.url().startsWith("https://cdn.sanity.io/"),
    mimeType: z.literal("video/mp4"),
    size: z.number().int().positive(),
  }),
  poster: RawImageSchema,
});
export type RawVideo = z.infer<typeof RawVideoSchema>;

/** Arrays an editor never filled come back as `null`. */
const list = <T extends z.ZodType>(item: T) => z.array(item).nullish().transform((value) => value ?? []);

export const RawProjectSchema = z.object({
  _id: z.string(),
  title: Text,
  slug: Text,
  number: z.number(),
  subtitle: Text,
  sector: z.string(),
  location: Text,
  funding: z.string().nullish(),
  status: z.string(),
  year: z.number().nullish(),
  roles: z.array(Text),
  overview: Text,
  scope: Text,
  brief: Text,
  process: Text,
  featured: z.boolean().nullish(),
  cover: RawNamedImageSchema,
  heroImages: list(RawNamedImageSchema),
  designImages: list(RawNamedImageSchema),
  progressImages: list(RawNamedImageSchema),
  videos: list(RawVideoSchema),
});
export type RawProject = z.infer<typeof RawProjectSchema>;

export const RawResponseSchema = z.object({ result: z.array(RawProjectSchema) });
