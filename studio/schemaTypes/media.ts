import { defineField, defineType, type ImageOptions } from "sanity";
import { ALT_LENGTH } from "./constants";
import { rejectGps, requireAsset, validateMediaName, validateVideoFile, warnIfSmall } from "./validation";

// Media items of a project. Each has `alt` (what is visible) and `name` (a stable
// key that `content/home.ts` and `content/seo.ts` use to pick an image).

/** Only the blur placeholder is extracted. Never `location` or `exif`, which can hold GPS. */
const IMAGE_OPTIONS: ImageOptions = { hotspot: true, metadata: ["lqip"], storeOriginalFilename: false };

const altField = defineField({
  name: "alt",
  title: "Alt text",
  type: "string",
  description:
    "Describe only what is visible, for people who can't see the image. For example: Completed front facade and gate. More examples in the editor guide.",
  validation: (rule) => rule.required().min(ALT_LENGTH.min).max(ALT_LENGTH.max),
});

const nameField = defineField({
  name: "name",
  title: "Name",
  type: "string",
  description: "A short, unique key in lowercase with hyphens, for example front-elevation.",
  validation: (rule) => rule.custom<string>(validateMediaName),
});

const imagePreview = {
  select: { title: "name", subtitle: "alt", media: "asset" },
};

export const projectImage = defineType({
  name: "projectImage",
  title: "Image",
  type: "image",
  options: IMAGE_OPTIONS,
  fields: [altField, nameField],
  preview: imagePreview,
  validation: (rule) => [
    rule.custom((value) => requireAsset(value, "an image")),
    rule.custom(rejectGps),
    rule.custom((value) => warnIfSmall(value)).warning(),
  ],
});

export const heroImage = defineType({
  name: "heroImage",
  title: "Hero image",
  type: "image",
  options: IMAGE_OPTIONS,
  fields: [
    altField,
    nameField,
    defineField({
      name: "homeOnly",
      title: "Home page only",
      type: "boolean",
      description:
        "Turn on for an image made only for the home page (for example a cut-out with a transparent background). It is never shown in the project's slider.",
      initialValue: false,
    }),
  ],
  preview: imagePreview,
  validation: (rule) => [
    rule.custom((value) => requireAsset(value, "an image")),
    rule.custom(rejectGps),
    rule.custom((value) => warnIfSmall(value)).warning(),
  ],
});

export const projectVideo = defineType({
  name: "projectVideo",
  title: "Video",
  type: "object",
  fields: [
    defineField({
      name: "file",
      title: "Video file (MP4, up to 25 MB)",
      type: "file",
      description: "Compress the video before uploading (see the editor guide). Sound is not played on the site.",
      options: { accept: "video/mp4", storeOriginalFilename: false },
      validation: (rule) => rule.custom(validateVideoFile),
    }),
    defineField({
      name: "poster",
      title: "Poster image",
      type: "image",
      description: "A still frame shown before the video plays. Use the same shape (landscape or portrait) as the video.",
      options: IMAGE_OPTIONS,
      validation: (rule) => [rule.custom((value) => requireAsset(value, "a poster image")), rule.custom(rejectGps)],
    }),
    altField,
    nameField,
  ],
  preview: {
    select: { title: "name", subtitle: "alt", media: "poster" },
  },
});
