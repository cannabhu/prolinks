"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

export function SmoothScroll({ children }: Readonly<{ children: ReactNode }>) {
  const reduced = useReducedMotion();

  // Lenis must not start under reduced motion, so <html> never gets the `lenis` class.
  if (reduced) return <>{children}</>;

  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: true, autoRaf: true }}>
      {children}
    </ReactLenis>
  );
}
