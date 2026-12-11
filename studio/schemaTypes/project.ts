import { defineArrayMember, defineField, defineType } from "sanity";
import { PROJECT_STATUSES, SECTORS } from "../../types/content-values";
import { MEDIA_LIMITS } from "./constants";
import {
  API_VERSION,
  KEBAB_CASE,
  slugify,
  validateSlugUnchanged,
  validateUniqueNumber,
} from "./validation";

// Mirrors `ProjectSchema` in `types/content.ts`. The site validates every field again
// with Zod when it pulls content at build time (spec 24), so a mismatch fails the build.

const TODO_HINT = "If it isn't known yet, write TODO: the site hides it.";

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

const story = (name: string, title: string, heading: string) =>
  defineField({
    name,
    title,
    type: "text",
    rows: 6,
    group: "story",
    description: `The portfolio section "${heading}". ${TODO_HINT}`,
    validation: (rule) => rule.required(),
  });

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  groups: [
    { name: "details", title: "Details", default: true },
    { name: "story", title: "Story" },
    { name: "media", title: "Photos and videos" },
  ],
  initialValue: async (_params, context) => {
    const client = context.getClient({ apiVersion: API_VERSION });
    const highest = await client.fetch<number | null>(`*[_type == "project"] | order(number desc)[0].number`);
    return { number: (highest ?? 0) + 1, status: "unconfirmed", featured: false };
  },
  fields: [
    // Details
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      group: "details",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      group: "details",
      description: "The end of the page address: /work/<this>. Generate it from the title. It can't change after publishing.",
      options: { source: "title", maxLength: 96, slugify },
      validation: (rule) => [
        rule.required(),
        rule.custom((value) =>
          !value?.current || KEBAB_CASE.test(value.current)
            ? true
            : "Use lowercase letters, numbers and single hyphens only",
        ),
        rule.custom(validateSlugUnchanged),
      ],
    }),
    defineField({
      name: "number",
      title: "Display order",
      type: "number",
      group: "details",
      description: "Projects are listed by this number, lowest first. Each project needs its own number.",
      validation: (rule) => [rule.required().integer().positive(), rule.custom<number>(validateUniqueNumber)],
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
      group: "details",
      description: "One line about the building, for example: Twin four-bedroom semi-detached duplex.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sector",
      title: "Sector",
      type: "string",
      group: "details",
      options: { list: SECTORS.map((value) => ({ value, title: capitalize(value) })), layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      group: "details",
      description: 'Keep "Unconfirmed" until the status is confirmed. Unconfirmed projects appear only under "All".',
      options: { list: PROJECT_STATUSES.map((value) => ({ value, title: capitalize(value) })), layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      group: "details",
      description: `For example: Ede, Osun State. ${TODO_HINT}`,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "funding",
      title: "Funding (optional)",
      type: "string",
      group: "details",
      description: "For example: TETFund, or Private development. Leave empty if not stated.",
    }),
    defineField({
      name: "year",
      title: "Year (optional)",
      type: "number",
      group: "details",
      description: "Only if confirmed. Leave empty otherwise.",
      validation: (rule) => rule.integer().min(1900).max(2100),
    }),
    defineField({
      name: "roles",
      title: "Prolinks' roles",
      type: "array",
      group: "details",
      description: "Short role names shown as chips, for example: Architectural design, Project management.",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "featured",
      title: "Featured on the home page",
      type: "boolean",
      group: "details",
    }),

    // Story
    story("overview", "Overview", "Location and Project Type"),
    story("scope", "Role and scope", "Prolinks' Role and Scope of Work"),
    story("brief", "Brief", "The Brief or Challenge"),
    story("process", "Process", "Design and Construction Process"),

    // Photos and videos
    defineField({
      name: "cover",
      title: "Cover image",
      type: "projectImage",
      group: "media",
      description:
        "The main image, used on cards and as the first slide. Photos must not carry GPS location: see the editor guide to turn it off on your phone.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "heroImages",
      title: `Hero images (${MEDIA_LIMITS.hero.min}–${MEDIA_LIMITS.hero.max})`,
      type: "array",
      group: "media",
      description: "The slider at the top of the project page, after the cover. Drag to reorder.",
      of: [defineArrayMember({ type: "heroImage" })],
      options: { layout: "grid" },
      validation: (rule) => rule.required().min(MEDIA_LIMITS.hero.min).max(MEDIA_LIMITS.hero.max),
    }),
    defineField({
      name: "designImages",
      title: `Design images (up to ${MEDIA_LIMITS.design.max})`,
      type: "array",
      group: "media",
      description: "Renders and finished views for the gallery. Drag to reorder.",
      of: [defineArrayMember({ type: "projectImage" })],
      options: { layout: "grid" },
      validation: (rule) => rule.max(MEDIA_LIMITS.design.max),
    }),
    defineField({
      name: "progressImages",
      title: `Construction progress images (up to ${MEDIA_LIMITS.progress.max})`,
      type: "array",
      group: "media",
      description: 'Site photos for the "Process of construction" section. Drag to reorder.',
      of: [defineArrayMember({ type: "projectImage" })],
      options: { layout: "grid" },
      validation: (rule) => rule.max(MEDIA_LIMITS.progress.max),
    }),
    defineField({
      name: "videos",
      title: `Videos (up to ${MEDIA_LIMITS.video.max})`,
      type: "array",
      group: "media",
      of: [defineArrayMember({ type: "projectVideo" })],
      validation: (rule) => rule.max(MEDIA_LIMITS.video.max),
    }),
  ],
  orderings: [
    { title: "Display order", name: "numberAsc", by: [{ field: "number", direction: "asc" }] },
  ],
  preview: {
    select: { title: "title", subtitle: "location", media: "cover" },
  },
});
