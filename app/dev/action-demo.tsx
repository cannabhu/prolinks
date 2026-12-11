"use client";

import { ArrowButton } from "@/components/ui/arrow-button";

// The button form needs a client parent to pass `onClick`.
export function ActionDemo() {
  return (
    <div className="flex gap-3">
      <ArrowButton onClick={() => {}} label="Previous (button)" direction="left" />
      <ArrowButton onClick={() => {}} label="Next (button)" />
    </div>
  );
}
