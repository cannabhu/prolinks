import { ViewTransition, type ReactNode } from "react";

const types = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-fade" };

/** Wrap each page's content in this. Not the layout: layouts persist, so enter and exit never fire there. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={types} exit={types} default="none">
      {children}
    </ViewTransition>
  );
}
