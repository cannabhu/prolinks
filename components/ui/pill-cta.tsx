import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export const pillCtaClasses =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-7 py-3.5 font-display font-bold uppercase tracking-tight text-on-brand shadow-[0_8px_24px_-6px_var(--color-brand)] transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 active:translate-y-0 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

type PillCtaProps = {
  href: string;
  children: ReactNode;
  /** Defaults to an `ArrowRight`. Pass `null` for no icon. */
  icon?: ReactNode;
  /** Opens in a new tab. */
  external?: boolean;
  className?: string;
};

export function PillCta({ href, children, icon, external = false, className }: PillCtaProps) {
  const classes = className ? `${pillCtaClasses} ${className}` : pillCtaClasses;
  const content = (
    <>
      {children}
      {icon === undefined ? <ArrowRight className="size-5" aria-hidden="true" /> : icon}
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    );
  }
  // Only site paths and in-page anchors go through next/link; tel: and mailto: stay plain anchors.
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <a href={href} className={classes}>
      {content}
    </a>
  );
}
