export type HomeSection = {
  id: string;
  /** Development label, not site copy. */
  title: string;
  /** The feature spec that replaces the placeholder. */
  spec: string;
};

// Later specs replace a placeholder with its real section and keep the same `id`. Ids never change.
export const homeSections: readonly HomeSection[] = [
  { id: "hero", title: "Hero", spec: "08" },
  { id: "capabilities", title: "Capabilities", spec: "09" },
  { id: "about", title: "About", spec: "09" },
  { id: "sectors", title: "Sectors", spec: "10" },
  { id: "current-work", title: "Current work", spec: "10" },
  { id: "previous-work", title: "Previous work", spec: "11" },
  { id: "stats", title: "Stats", spec: "11" },
  { id: "testimonials", title: "Testimonials (hidden by flag)", spec: "12" },
  { id: "clients", title: "Clients (hidden by flag)", spec: "12" },
  { id: "contact-cta", title: "Contact call to action", spec: "12" },
] as const;
