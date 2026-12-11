import type { HomeSection } from "./sections";

export function SectionPlaceholder({ id, title, spec }: HomeSection) {
  const isDev = process.env.NODE_ENV !== "production";
  return (
    <section id={id} aria-label={title} className="scroll-mt-16 md:scroll-mt-20">
      {isDev ? (
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28">
          <div className="min-h-[40vh] rounded-2xl border-2 border-dashed border-copy-subtle bg-surface flex flex-col items-center justify-center gap-2 text-center">
            <p className="font-display text-xl md:text-2xl font-extrabold uppercase tracking-tight text-ink">
              {title}
            </p>
            <p className="font-display text-xl font-medium uppercase tracking-tight text-copy">
              Spec {spec}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
