"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";
import { SmoothScroll } from "./smooth-scroll";

const loadFeatures = () => import("./features").then((mod) => mod.default);

export function MotionProvider({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <MotionConfig reducedMotion="user">
      {/* strict: any motion.* component (instead of m.*) throws in development. */}
      <LazyMotion features={loadFeatures} strict>
        <SmoothScroll>{children}</SmoothScroll>
      </LazyMotion>
    </MotionConfig>
  );
}
