"use client";

import { useCallback, useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePrefersReducedMotion } from "@/components/motion/use-prefers-reduced-motion";

type CarouselProps = {
  children: ReactNode[];
  label: string;
  className?: string;
  slideClassName?: string;
  controls?: boolean;
  /** `light` (default) is for use over photos. `dark` is for light backgrounds. */
  tone?: "light" | "dark";
  /** `overlay` (default): chevrons at the sides and dots. `brand`: two yellow round buttons at the bottom right, readable on any photo. */
  variant?: "overlay" | "brand";
  /** Slide shown first. Embla reads it on mount only. */
  startIndex?: number;
  /** `dots` (default) or a live "N / M" text counter. Only applies to the `overlay` variant. */
  indicator?: "dots" | "count";
};

const navButtonBase =
  "absolute top-1/2 -translate-y-1/2 flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px]";
const brandButton =
  "flex size-11 items-center justify-center rounded-full bg-brand text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const tones = {
  light: {
    nav: `${navButtonBase} text-base focus-visible:outline-brand`,
    dot: "group flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-brand",
    on: "bg-base",
    off: "bg-base/50",
  },
  dark: {
    nav: `${navButtonBase} text-ink focus-visible:outline-ink`,
    dot: "group flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ink",
    on: "bg-ink",
    off: "bg-ink/30",
  },
} as const;

export function Carousel({
  children,
  label,
  className,
  slideClassName,
  controls = true,
  tone = "light",
  variant = "overlay",
  startIndex = 0,
  indicator = "dots",
}: CarouselProps) {
  const t = tones[tone];
  const [viewportRef, embla] = useEmblaCarousel({ loop: true, align: "center", startIndex });
  const [selected, setSelected] = useState(startIndex);
  const reduced = usePrefersReducedMotion();
  const count = children.length;

  useEffect(() => {
    if (!embla) return;
    const update = () => setSelected(embla.selectedScrollSnap());
    update();
    embla.on("select", update).on("reInit", update);
    return () => {
      embla.off("select", update).off("reInit", update);
    };
  }, [embla]);

  const prev = useCallback(() => embla?.scrollPrev(reduced), [embla, reduced]);
  const next = useCallback(() => embla?.scrollNext(reduced), [embla, reduced]);
  const goTo = useCallback((i: number) => embla?.scrollTo(i, reduced), [embla, reduced]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`relative ${className ?? ""}`}
    >
      <div ref={viewportRef} className="overflow-hidden">
        <div className="flex">
          {children.map((child, index) => (
            <div
              key={index}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              className={`min-w-0 shrink-0 grow-0 basis-full ${slideClassName ?? ""}`}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
      {controls && count > 1 && variant === "brand" ? (
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className={brandButton}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className={brandButton}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
      {controls && count > 1 && variant === "overlay" ? (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className={`${t.nav} left-1`}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className={`${t.nav} right-1`}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          {indicator === "count" ? (
            <p
              aria-live="polite"
              className="absolute inset-x-0 bottom-2 text-center font-display text-sm font-bold text-base"
            >
              {selected + 1} / {count}
            </p>
          ) : (
          <div className="absolute inset-x-0 bottom-2 flex justify-center">
              {children.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === selected ? "true" : undefined}
                  className={t.dot}
                >
                  <span
                    className={`size-2 rounded-full ${index === selected ? t.on : t.off}`}
                  />
                </button>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
