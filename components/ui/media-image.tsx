import type { GeneratedMedia } from "@/types/content";

type MediaImageProps = {
  media: GeneratedMedia;
  sizes: string;
  priority?: boolean;
  /** Cut-out images with alpha: skip the blur background, which would show through transparent areas. */
  transparent?: boolean;
  className?: string;
};

/**
 * The only way images render on the site. `srcset` holds Sanity CDN URLs at
 * 640/1280/2048 wide (`fit=max`, `auto=format`), built by `npm run cms:pull`, so
 * this is a plain `<img srcset>` with the blur placeholder painted as its
 * background until the file loads.
 */
export function MediaImage({ media, sizes, priority = false, transparent = false, className }: MediaImageProps) {
  // `fit=max` never upscales: a small source stops short of its top tier, so
  // describe each file by the width it actually has.
  const srcSet = media.srcset
    .map(({ w, src }) => `${src} ${Math.min(w, media.width)}w`)
    .join(", ");
  const src = (media.srcset.find(({ w }) => w === 1280) ?? media.srcset.at(-1))?.src;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- media is resized by the Sanity CDN (scripts/cms/pull.ts builds the URLs); next/image would re-encode it
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      width={media.width}
      height={media.height}
      alt={media.alt}
      decoding="async"
      loading={priority ? undefined : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      className={className}
      style={transparent ? undefined : { backgroundImage: `url("${media.blurDataURL}")`, backgroundSize: "cover" }}
    />
  );
}
