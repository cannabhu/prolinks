"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "motion/react";
import { EASE } from "./constants";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

type CounterProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  format?: (n: number) => string;
  className?: string;
};

const defaultFormat = (n: number) => String(Math.round(n));

export function Counter({
  value,
  prefix = "",
  suffix = "",
  duration = 1.6,
  format = defaultFormat,
  className,
}: CounterProps) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  // Starts at the final value so server HTML (and no-JS visitors) see the real number.
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (reduced || !inView) return;
    const controls = animate(0, value, {
      duration,
      ease: EASE,
      onUpdate: (latest) => setShown(latest),
    });
    return () => controls.stop();
  }, [reduced, inView, value, duration]);

  const final = `${prefix}${format(value)}${suffix}`;

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      <span aria-hidden="true">{`${prefix}${format(shown)}${suffix}`}</span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
