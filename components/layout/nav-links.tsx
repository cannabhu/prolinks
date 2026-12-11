"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/content/navigation";
import { isActivePath } from "@/lib/nav";

export function NavLinks({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={className}>
      <ul className="flex items-center gap-2">
        {navLinks.map((link) => {
          const active = isActivePath(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`group inline-flex min-h-11 items-center px-3 font-display font-bold uppercase tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  active ? "text-ink" : "text-copy"
                }`}
              >
                <span className="relative">
                  {link.label}
                  {active ? (
                    <span aria-hidden="true" className="absolute inset-x-0 -bottom-1 h-1 bg-brand" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-1 origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none motion-reduce:group-hover:scale-x-0"
                    />
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
