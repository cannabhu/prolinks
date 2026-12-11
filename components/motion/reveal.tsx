"use client";

import type { ReactNode } from "react";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { DURATION, EASE, STAGGER } from "./constants";

type SharedProps = {
  delay?: number;
  /** Animate on mount instead of on view, for above-the-fold content. */
  immediate?: boolean;
  className?: string;
};

type FadeUpProps = SharedProps & {
  variant?: "fade-up";
  as?: "div" | "p" | "li" | "section" | "span";
  children: ReactNode;
};

type MaskProps = SharedProps & {
  variant: "mask";
  as?: "h1" | "h2" | "h3" | "p";
  text: string;
  id?: string;
};

export type RevealProps = FadeUpProps | MaskProps;

const VIEWPORT = { once: true, margin: "-10% 0px" } as const;

const tags = {
  div: m.div,
  p: m.p,
  li: m.li,
  section: m.section,
  span: m.span,
  h1: m.h1,
  h2: m.h2,
  h3: m.h3,
} as const;

export function Reveal(props: RevealProps) {
  // Under reduced motion the transition has no duration. The CSS rule in globals.css shows the
  // final state before hydration. The markup is the same on server and client.
  const reduced = useReducedMotion();
  const { delay = 0, immediate = false, className } = props;
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: VIEWPORT };

  if (props.variant === "mask") {
    const Tag = tags[props.as ?? "h2"];
    const words = props.text.split(/\s+/).filter(Boolean);
    return (
      <Tag
        id={props.id}
        className={className}
        data-reveal
        aria-label={props.text}
        initial="hidden"
        {...trigger}
        transition={{ staggerChildren: reduced ? 0 : STAGGER, delayChildren: reduced ? 0 : delay }}
      >
        {words.map((word, index) => (
          // Bottom padding with an equal negative margin keeps descenders from being clipped.
          <span
            key={index}
            aria-hidden="true"
            className="inline-block overflow-hidden pb-[0.15em] -mb-[0.15em] align-top"
          >
            <m.span
              data-reveal
              className="inline-block"
              variants={{ hidden: { y: "110%" }, show: { y: 0 } }}
              transition={{ duration: reduced ? 0 : DURATION.reveal, ease: EASE }}
            >
              {word}
              {index < words.length - 1 ? " " : ""}
            </m.span>
          </span>
        ))}
      </Tag>
    );
  }

  const Tag = tags[props.as ?? "div"];
  return (
    <Tag
      className={className}
      data-reveal
      initial={{ opacity: 0, y: 24 }}
      {...(immediate ? { animate: { opacity: 1, y: 0 } } : { whileInView: { opacity: 1, y: 0 }, viewport: VIEWPORT })}
      transition={{ duration: reduced ? 0 : DURATION.reveal, ease: EASE, delay: reduced ? 0 : delay }}
    >
      {props.children}
    </Tag>
  );
}
