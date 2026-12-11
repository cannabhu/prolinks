import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

const classes =
  "group inline-flex min-h-11 items-center gap-2 font-display font-bold uppercase text-copy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

type TextLinkProps = {
  href: string;
  children: ReactNode;
  /** Opens in a new tab. Only applies to non-internal hrefs. */
  external?: boolean;
};

export function TextLink({ href, children, external = false }: TextLinkProps) {
  const content = (
    <>
      {children}
      <ArrowRight
        className="size-4 transition-transform motion-reduce:transition-none group-hover:translate-x-1"
        aria-hidden="true"
      />
    </>
  );
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <a
      href={href}
     
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={classes}
    >
      {content}
    </a>
  );
}
