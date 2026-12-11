"use client";

import type { Sector } from "@/types/content";
import type { WorkFilters } from "@/lib/work-filters";

type WorkFiltersProps = { filters: WorkFilters; onChange: (next: WorkFilters) => void };

const SECTORS: { value: Sector | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "institutional", label: "Institutional" },
];

const STATUSES: { value: WorkFilters["status"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
];

function Chip({ pressed, label, onClick }: { pressed: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-11 rounded-full px-5 font-display font-bold uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
        pressed ? "bg-brand text-on-brand" : "bg-surface text-copy"
      }`}
    >
      {label}
    </button>
  );
}

export function WorkFilterBar({ filters, onChange }: WorkFiltersProps) {
  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Filter by sector" className="flex flex-wrap gap-2">
        {SECTORS.map(({ value, label }) => (
          <Chip
            key={value}
            label={label}
            pressed={filters.sector === value}
            onClick={() => onChange({ ...filters, sector: value })}
          />
        ))}
      </div>
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {STATUSES.map(({ value, label }) => (
          <Chip
            key={value}
            label={label}
            pressed={filters.status === value}
            onClick={() => onChange({ ...filters, status: value })}
          />
        ))}
      </div>
    </div>
  );
}
