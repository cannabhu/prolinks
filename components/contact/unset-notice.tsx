import { isTodo } from "@/lib/content";
import { getSiteConfig } from "@/lib/projects";

export function UnsetNotice() {
  if (process.env.NODE_ENV === "production") return null;
  const site = getSiteConfig();
  const unset = (["phone", "whatsapp", "email", "address"] as const).filter((field) =>
    isTodo(site[field]),
  );
  if (unset.length === 0) return null;
  return (
    <div className="rounded-2xl border border-dashed border-copy-subtle bg-surface p-5 text-copy">
      Unset in content/site.ts: {unset.join(", ")}
    </div>
  );
}
