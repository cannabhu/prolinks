"use client";

import { useRef, type ReactNode } from "react";
import * as m from "motion/react-m";
import { useScroll, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  /** Percent. Scales the default -8% → 8% travel. */
  distance?: number;
};

const DEFAULT_DISTANCE = 8;

function ParallaxMotion({ children, className, distance = DEFAULT_DISTANCE }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // The inner layer is 116% tall, so it has 8% of spare height above and below. A percent
  // translate is relative to the layer itself, so scale by 100/116 to keep the travel within it.
  const travel = (distance * 100) / 116;
  const y = useTransform(scrollYProgress, [0, 1], [`${-travel}%`, `${travel}%`]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <m.div style={{ y }} className="absolute inset-x-0 -top-[8%] h-[116%]">
        {children}
      </m.div>
    </div>
  );
}

export function Parallax(props: ParallaxProps) {
  const reduced = usePrefersReducedMotion();

  // No useScroll subscription under reduced motion.
  if (reduced) {
    return (
      <div className={`relative overflow-hidden ${props.className ?? ""}`}>
        <div className="absolute inset-x-0 -top-[8%] h-[116%]">{props.children}</div>
      </div>
    );
  }
  return <ParallaxMotion {...props} />;
}
