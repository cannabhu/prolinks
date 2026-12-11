"use client";

import { useSyncExternalStore, type ReactNode } from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const getSnapshot = () => window.scrollY > 8;
const getServerSnapshot = () => false;

export function HeaderShell({ children }: { children: ReactNode }) {
  const scrolled = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={`sticky top-0 z-40 bg-base/90 backdrop-blur transition-[border-color,box-shadow] duration-300 motion-reduce:transition-none ${
        scrolled ? "border-b border-surface shadow-sm" : "border-b border-transparent"
      }`}
    >
      {children}
    </header>
  );
}
