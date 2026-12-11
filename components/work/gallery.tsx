"use client";

import { useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { MediaImage } from "@/components/ui/media-image";
import { Lightbox } from "@/components/work/lightbox";
import type { GeneratedMedia } from "@/types/content";

type GalleryProps = {
  images: GeneratedMedia[];
  layout: "mosaic" | "grid";
  label: string;
};

// Literal class names, so Tailwind can see them.
const MOSAIC_SPANS = ["md:col-span-7", "md:col-span-5", "md:col-span-5", "md:col-span-7"] as const;
const MOSAIC_SIZES = ["(min-width:768px) 58vw, 100vw", "(min-width:768px) 42vw, 100vw"] as const;

export function Gallery({ images, layout, label }: GalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const lastTile = useRef<HTMLButtonElement | null>(null);
  const mosaic = layout === "mosaic";

  function handleClose() {
    setOpenIndex(null);
    lastTile.current?.focus();
  }

  return (
    <>
      <div
        className={
          mosaic
            ? "grid grid-cols-1 gap-4 md:grid-cols-12"
            : "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4"
        }
      >
        {images.map((image, index) => {
          const span = mosaic ? MOSAIC_SPANS[index % MOSAIC_SPANS.length] : undefined;
          const wide = mosaic && index % MOSAIC_SPANS.length !== 1 && index % MOSAIC_SPANS.length !== 2;
          return (
            // The grid item carries the column span; the button fills it.
            <Reveal key={image.name} className={span} delay={Math.min(index * 0.05, 0.3)}>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => {
                  lastTile.current = event.currentTarget;
                  setOpenIndex(index);
                }}
                className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  mosaic ? "h-64 md:h-80" : "aspect-[4/3]"
                }`}
              >
                <MediaImage
                  media={image}
                  sizes={
                    mosaic
                      ? MOSAIC_SIZES[wide ? 0 : 1]
                      : "(min-width:768px) 33vw, 50vw"
                  }
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </button>
            </Reveal>
          );
        })}
      </div>
      <Lightbox images={images} openIndex={openIndex} onClose={handleClose} label={label} />
    </>
  );
}
