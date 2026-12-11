import { z } from "zod";
import { MEDIA_ROLES, PROJECT_STATUSES, SECTORS } from "./content-values";

// The single definition of the content model. Sector, ProjectStatus and MediaRole values are
// never renamed, and published slugs never change (architecture-context.md → Invariants).

const Text = z.string().min(1);

/** Placeholder for a value only the owner can supply. See `isTodo()` in `lib/content.ts`. */
const Todo = z.literal("TODO");

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Any project slug: kebab-case. Projects come from Sanity, where a slug can't change once published. */
export const ProjectSlugSchema = z.string().regex(KEBAB_CASE, "kebab-case");
export type ProjectSlug = z.infer<typeof ProjectSlugSchema>;

/**
 * The 11 projects from the PDF. Used only by the local media pipeline (`scripts/media/`) and the
 * Studio import (`studio/scripts/`), which stay until the content is imported into the production
 * Sanity project. The site reads its projects from Sanity.
 */
export const OriginalProjectSlugSchema = z.enum([
  "wings-of-shelter",
  "fedpoly-ede-civil-engineering-lab",
  "hallmark-university",
  "hoslad-office-building",
  "sidi-ayokas-place",
  "bells-lecture-theatre",
  "bells-chemical-laboratory",
  "unilorin-faculty-of-law",
  "westgate-mall",
  "casa-victoria",
  "mr-biggs-akobo",
]);
export type OriginalProjectSlug = z.infer<typeof OriginalProjectSlugSchema>;

export const SectorSchema = z.enum(SECTORS);
export type Sector = z.infer<typeof SectorSchema>;

export const ProjectStatusSchema = z.enum(PROJECT_STATUSES);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

export const MediaRoleSchema = z.enum(MEDIA_ROLES);
export type MediaRole = z.infer<typeof MediaRoleSchema>;

/** One raw file chosen for publication. `file` is relative to `media-source/<slug>/`. */
export const CuratedMediaSchema = z
  .object({
    file: Text,
    name: z.string().regex(KEBAB_CASE, "kebab-case"),
    role: MediaRoleSchema,
    alt: Text,
    order: z.number().int(),
    /** `video` rows only: trims the source, in seconds. */
    clip: z
      .object({ start: z.number().nonnegative(), seconds: z.number().positive() })
      .strict()
      .optional(),
  })
  .strict();
export type CuratedMedia = z.infer<typeof CuratedMediaSchema>;

export const MediaWidthSchema = z.union([z.literal(640), z.literal(1280), z.literal(2048)]);
export type MediaWidth = z.infer<typeof MediaWidthSchema>;

/**
 * One entry of the local manifest `content/media.generated.json`, written only by the media
 * scripts. Kept for the Studio import into the production Sanity project; the site doesn't read it.
 */
export const LocalMediaSchema = z
  .object({
    slug: OriginalProjectSlugSchema,
    name: Text,
    role: MediaRoleSchema,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    blurDataURL: z.string().startsWith("data:image/webp;base64,"),
    alt: Text,
    order: z.number().int(),
    srcset: z.array(z.object({ w: MediaWidthSchema, src: Text }).strict()),
    poster: Text.optional(),
    src: Text.optional(),
  })
  .strict();
export type LocalMedia = z.infer<typeof LocalMediaSchema>;

/** Every media URL the site renders is on the Sanity CDN. */
const CdnUrl = z.url().startsWith("https://cdn.sanity.io/");

/** One media entry of `content/cms.generated.json`, written only by `npm run cms:pull`. */
export const GeneratedMediaSchema = z
  .object({
    slug: ProjectSlugSchema,
    name: z.string().regex(KEBAB_CASE, "kebab-case"),
    role: MediaRoleSchema,
    /** After the editor's crop. Videos use the poster's size, which matches the video. */
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    blurDataURL: z.string().startsWith("data:image/"),
    alt: Text,
    /** Position within its role, from 1. */
    order: z.number().int().positive(),
    srcset: z.array(z.object({ w: MediaWidthSchema, src: CdnUrl }).strict()),
    /** Hero images made for the home page only (a transparent cut-out). Never shown in a project slider. */
    homeOnly: z.boolean().optional(),
    /** Images only: a 1200×630 JPEG crop for Open Graph and Twitter cards. */
    og: CdnUrl.optional(),
    poster: CdnUrl.optional(),
    src: CdnUrl.optional(),
  })
  .strict();
export type GeneratedMedia = z.infer<typeof GeneratedMediaSchema>;

export const ProjectSchema = z
  .object({
    slug: ProjectSlugSchema,
    number: z.number().int().min(1),
    title: Text,
    subtitle: Text,
    sector: SectorSchema,
    location: Text,
    funding: Text.optional(),
    status: ProjectStatusSchema,
    year: z.number().int().nullable(),
    roles: z.array(Text).min(1),
    overview: Text,
    scope: Text,
    brief: Text,
    process: Text,
    featured: z.boolean(),
  })
  .strict();
export type Project = z.infer<typeof ProjectSchema>;

/** `content/cms.generated.json`: every published project and its media, from Sanity. */
export const CmsSnapshotSchema = z
  .object({
    projects: z.array(ProjectSchema).min(1),
    media: z.array(GeneratedMediaSchema),
  })
  .strict();
export type CmsSnapshot = z.infer<typeof CmsSnapshotSchema>;

export const CompanySchema = z
  .object({
    name: Text,
    founded: z.number().int(),
    yearsOfExperience: z.number().int().positive(),
    tagline: Text,
    strapline: Text,
    intro: z.array(Text),
    whatWeDo: z.array(Text),
    capabilities: z.array(Text),
    sectorsServed: z.array(Text),
    approach: z.array(Text),
  })
  .strict();
export type Company = z.infer<typeof CompanySchema>;

export const TeamMemberSchema = z
  .object({
    slug: Text,
    name: Text,
    title: Text,
    bio: z.array(Text),
    qualifications: z.array(Text),
    responsibilities: z.array(Text).optional(),
    experience: z.array(Text),
    focus: Text.optional(),
  })
  .strict();
export type TeamMember = z.infer<typeof TeamMemberSchema>;

export const TestimonialSchema = z
  .object({
    quote: Text,
    name: Text,
    role: Text,
  })
  .strict();
export type Testimonial = z.infer<typeof TestimonialSchema>;

export const SiteConfigSchema = z
  .object({
    phone: Text,
    /** International format, digits only (for example `234…`). */
    whatsapp: z.union([Todo, z.string().regex(/^\d+$/, "digits only, international format")]),
    whatsappMessage: Text,
    email: z.union([Todo, z.email()]),
    address: Text,
    socials: z.array(z.object({ label: Text, url: z.url() }).strict()),
    flags: z
      .object({
        showTestimonials: z.boolean(),
        showClientLogos: z.boolean(),
      })
      .strict(),
    testimonials: z.array(TestimonialSchema),
    clientNames: z.array(Text),
  })
  .strict();
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
