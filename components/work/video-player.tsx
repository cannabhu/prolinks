"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { GeneratedMedia } from "@/types/content";

export function VideoPlayer({ media }: { media: GeneratedMedia }) {
  const { src, poster } = media;
  if (!src || !poster) throw new Error(`Video "${media.slug}/${media.name}" needs a src and a poster`);

  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (playing) videoRef.current?.focus();
  }, [playing]);

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-surface"
      style={{ aspectRatio: `${media.width} / ${media.height}` }}
    >
      {playing ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          playsInline
          autoPlay
          controls
          aria-label={media.alt}
          className="size-full object-cover"
        />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- poster frame, resized by the Sanity CDN */}
          <img
            src={poster}
            alt={media.alt}
            width={media.width}
            height={media.height}
            loading="lazy"
            className="size-full object-cover"
            style={{ backgroundImage: `url("${media.blurDataURL}")`, backgroundSize: "cover" }}
          />
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label="Play video"
            className="absolute left-1/2 top-1/2 flex size-[72px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-on-brand transition-transform duration-300 hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <Play className="size-8 fill-current" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
