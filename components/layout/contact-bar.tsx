import { ContactLink } from "@/components/layout/contact-link";
import type { ContactAction } from "@/lib/contact-links";

export function ContactBar({ actions }: { actions: ContactAction[] }) {
  if (actions.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-surface bg-base pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto grid max-w-7xl grid-flow-col auto-cols-fr">
        {actions.map((action) => (
          <li key={action.kind} className="flex">
            <ContactLink
              action={action}
              className="w-full justify-center text-sm text-ink"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
