"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";
import { Carousel } from "@/components/ui/carousel";
import { MediaImage } from "@/components/ui/media-image";
import type { GeneratedMedia } from "@/types/content";

type LightboxProps = {
  images: GeneratedMedia[];
  openIndex: number | null;
  onClose: () => void;
  label: string;
};

export function Lightbox({ images, openIndex, onClose, label }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // The carousel mounts only after the dialog is open (its `toggle` event), so Embla measures a real size
  // and no lightbox image is requested while closed.
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openIndex !== null) {
      if (!dialog.open) dialog.showModal();
      closeRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [openIndex]);

  // Lock page scroll while open. Cleanup restores it on close and on unmount.
  useEffect(() => {
    if (!shown) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [shown]);

  function handleClose() {
    setShown(false);
    onClose();
  }

  // Focus starts on the close button, outside the carousel, so route the arrows to its buttons.
  // The carousel's own handler calls preventDefault, which stops a double move.
  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.defaultPrevented) return;
    const name = event.key === "ArrowLeft" ? "Previous slide" : event.key === "ArrowRight" ? "Next slide" : null;
    if (!name) return;
    event.preventDefault();
    event.currentTarget.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)?.click();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      data-lenis-prevent
      onToggle={(event) => {
        if (event.newState === "open") setShown(true);
      }}
      onClose={handleClose}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-ink/95 p-0 text-base opacity-100 scale-100 transition duration-300 backdrop:bg-transparent starting:opacity-0 starting:scale-[0.98] motion-reduce:transition-none"
    >
      <button
        ref={closeRef}
        type="button"
        onClick={() => dialogRef.current?.close()}
        aria-label="Close"
        className="absolute right-3 top-3 z-10 inline-flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <X className="size-6" aria-hidden="true" />
      </button>
      {openIndex !== null && shown ? (
        <Carousel label={label} startIndex={openIndex} indicator="count" className="pt-14">
          {images.map((image) => (
            <div
              key={image.name}
              className="flex h-[calc(100dvh-7rem)] flex-col items-center justify-center px-12"
            >
              <div className="flex min-h-0 w-full flex-1 items-center justify-center">
                <MediaImage
                  media={image}
                  transparent
                  sizes="100vw"
                  className="size-auto max-h-full max-w-full object-contain"
                />
              </div>
              <p className="mt-2 shrink-0 text-center text-sm text-base">{image.alt}</p>
            </div>
          ))}
        </Carousel>
      ) : null}
    </dialog>
  );
}
