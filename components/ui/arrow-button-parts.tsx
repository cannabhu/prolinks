import { ArrowLeft, ArrowRight } from "lucide-react";

export type ArrowDirection = "right" | "left";

export const arrowButtonClasses =
  "group inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function ArrowIcon({ direction }: { direction: ArrowDirection }) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight;
  const nudge = direction === "left" ? "group-hover:-translate-x-1" : "group-hover:translate-x-1";
  return (
    <Icon
      className={`size-5 text-on-brand transition-transform motion-reduce:transition-none ${nudge}`}
      aria-hidden="true"
    />
  );
}
