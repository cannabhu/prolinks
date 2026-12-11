import Link from "next/link";
import { getCompany } from "@/lib/projects";

/** Text wordmark until the owner supplies an SVG logo. */
export function Wordmark({ className }: { className?: string }) {
  const { name } = getCompany();
  const firstWord = (name.split(" ")[0] ?? name).toUpperCase();
  return (
    <Link
      href="/"
      aria-label={name}
      className={`inline-flex min-h-11 items-center bg-brand px-3 font-display text-xl font-extrabold tracking-tight text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${className ?? ""}`}
    >
      {firstWord}
    </Link>
  );
}
