"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { DURATION, EASE } from "@/components/motion/constants";
import { ProjectCard } from "@/components/work/project-card";
import { WorkFilterBar } from "@/components/work/work-filters";
import { filterItems, filtersToSearch, parseFilters, type WorkFilters, type WorkItem } from "@/lib/work-filters";

type WorkIndexProps = { items: WorkItem[] };

const GRID = "relative grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

function WorkIndexInner({ items }: WorkIndexProps) {
  const params = useSearchParams();
  const reduced = useReducedMotion();
  const filters = parseFilters(params);
  const visible = filterItems(items, filters);

  // Next integrates replaceState with useSearchParams: no scroll, no new history entry.
  const change = (next: WorkFilters) => {
    window.history.replaceState(null, "", `/work${filtersToSearch(next)}`);
  };

  return (
    <div>
      <div className="min-h-24">
        <WorkFilterBar filters={filters} onChange={change} />
      </div>
      <p aria-live="polite" className="mt-6 text-copy">
        {visible.length === 1 ? "1 project" : `${visible.length} projects`}
      </p>
      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-surface p-8 text-center md:p-12">
          <p className="font-display text-xl font-bold uppercase">No projects match these filters.</p>
          <button
            type="button"
            onClick={() => change({ sector: "all", status: "all" })}
            className="mt-5 min-h-11 rounded-full bg-brand px-6 font-display font-bold uppercase text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <LayoutGroup>
          <ul className={`mt-6 ${GRID}`}>
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map(({ project, cover }, index) => (
                <m.li
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={reduced ? { duration: 0 } : { duration: DURATION.hover, ease: EASE }}
                >
                  <ProjectCard project={project} cover={cover} headingAs="h2" priority={index === 0} />
                </m.li>
              ))}
            </AnimatePresence>
          </ul>
        </LayoutGroup>
      )}
    </div>
  );
}

/** The static HTML holds the unfiltered cards, so the page works without JavaScript. */
export function WorkIndex({ items }: WorkIndexProps) {
  return (
    <Suspense
      fallback={
        <div>
          <div className="h-24" />
          <ul className={`mt-6 ${GRID}`}>
            {items.map(({ project, cover }, index) => (
              <li key={project.slug}>
                <ProjectCard project={project} cover={cover} headingAs="h2" priority={index === 0} />
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <WorkIndexInner items={items} />
    </Suspense>
  );
}
