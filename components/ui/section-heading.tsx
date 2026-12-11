import { Reveal } from "@/components/motion/reveal";

type SectionHeadingProps = {
  label: string;
  heading: string;
  as?: "h1" | "h2";
  align?: "left" | "center";
  /** Light text, for ink backgrounds. */
  invert?: boolean;
  /** Id for the heading element, for `aria-labelledby`. */
  id?: string;
};

export function SectionHeading({
  label,
  heading,
  as = "h2",
  align = "left",
  invert = false,
  id,
}: SectionHeadingProps) {
  const color = invert ? "text-base" : "text-ink";
  return (
    <div className={align === "center" ? "text-center" : "text-left"}>
      <p className={`font-display text-xl md:text-2xl font-medium uppercase tracking-tight ${color}`}>
        {label}
      </p>
      <Reveal
        variant="mask"
        as={as}
        text={heading}
        id={id}
        className={`font-display text-4xl md:text-6xl font-extrabold uppercase leading-[0.95] tracking-tight ${color}`}
      />
    </div>
  );
}
