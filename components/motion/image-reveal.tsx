"use client";

import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { DURATION, EASE } from "./constants";

type ImageRevealProps = {
  children: ReactNode;
  /** Radius and aspect ratio come from the caller. */
  className?: string;
  delay?: number;
};

const VIEWPORT = { once: true, margin: "-10% 0px" } as const;

// Never wrap the LCP image (home hero, project hero): a clipped element delays LCP. Use Parallax there.
export function ImageReveal({ children, className, delay = 0 }: ImageRevealProps) {
  const reduced = useReducedMotion();
  const transition = {
    duration: reduced ? 0 : DURATION.image,
    ease: EASE,
    delay: reduced ? 0 : delay,
  };

  return (
    <m.div
      data-reveal
      className={`overflow-hidden ${className ?? ""}`}
      initial={{ clipPath: "inset(0 0 100% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={VIEWPORT}
      transition={transition}
    >
      <m.div
        data-reveal
        className="size-full"
        initial={{ scale: 1.1 }}
        whileInView={{ scale: 1 }}
        viewport={VIEWPORT}
        transition={transition}
      >
        {children}
      </m.div>
    </m.div>
  );
}
