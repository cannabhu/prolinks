"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { ContactLink } from "@/components/layout/contact-link";
import { navLinks } from "@/content/navigation";
import type { ContactAction } from "@/lib/contact-links";
import { isActivePath } from "@/lib/nav";

export function MobileMenu({ actions }: { actions: ContactAction[] }) {
  const pathname = usePathname();
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  // Lock page scroll while open. Cleanup restores it on close and on unmount.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Close when the route changes.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  function openMenu() {
    dialogRef.current?.showModal();
    setOpen(true);
  }

  function closeMenu() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={openMenu}
        aria-expanded={open}
        aria-controls={dialogId}
        aria-label="Open menu"
        className="inline-flex size-11 items-center justify-center text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:hidden"
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>

      {/* Native dialog: showModal() gives the focus trap and Esc handling. */}
      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => {
          setOpen(false);
          buttonRef.current?.focus();
        }}
        className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-y-auto border-0 bg-ink p-0 text-base opacity-100 transition-opacity duration-300 backdrop:bg-transparent starting:opacity-0 motion-reduce:transition-none"
      >
        <div className="mx-auto flex min-h-full max-w-7xl flex-col px-5">
          <div className="flex h-16 items-center justify-end">
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="inline-flex size-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile" className="mt-6">
            <ul className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <li
                    key={link.href}
                    className="translate-y-0 transition-transform duration-500 starting:translate-y-4 motion-reduce:transition-none"
                  >
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className="inline-flex min-h-11 items-center font-display text-4xl font-extrabold uppercase tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      <span className="relative">
                        {link.label}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 -bottom-1 h-1 bg-brand"
                          />
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {actions.length > 0 && (
            <ul className="mt-auto flex flex-col gap-1 py-10">
              {actions.map((action) => (
                <li
                  key={action.kind}
                  className="translate-y-0 transition-transform duration-500 starting:translate-y-4 motion-reduce:transition-none"
                >
                  <ContactLink action={action} tone="ink" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
