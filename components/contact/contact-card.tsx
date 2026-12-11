import { ActionIcon } from "@/components/layout/contact-link";
import { ArrowButton } from "@/components/ui/arrow-button";
import type { ContactAction } from "@/lib/contact-links";

const CTA = { call: "Call now", whatsapp: "Chat on WhatsApp", email: "Send an email" } as const;
const FIELD = { call: "phone", whatsapp: "whatsapp", email: "email" } as const;

const base = "flex min-h-11 flex-col gap-4 rounded-2xl bg-surface p-6 md:p-8";

export function ContactCard({ action }: { action: ContactAction }) {
  const cta = CTA[action.kind];
  const body = (
    <>
      <span className="flex size-14 items-center justify-center rounded-full bg-brand text-on-brand [&_svg]:size-6">
        <ActionIcon kind={action.kind} />
      </span>
      <h2 className="font-display text-xl md:text-2xl font-extrabold uppercase text-ink">
        {action.label}
      </h2>
      {action.kind === "whatsapp" ? (
        <p className="text-copy">Opens a chat with a prefilled message.</p>
      ) : (
        <p className="text-copy text-lg break-words">{action.display}</p>
      )}
      <span className="mt-auto flex items-center justify-between gap-4 pt-2 font-display font-bold uppercase text-ink">
        {cta}
        <ArrowButton decorative />
      </span>
    </>
  );

  if (action.href === null) {
    // Only reachable in development: production drops actions without an href.
    return (
      <div
        aria-disabled="true"
        title={`TODO: set ${FIELD[action.kind]} in content/site.ts`}
        className={`${base} opacity-50`}
      >
        {body}
      </div>
    );
  }

  return (
    <a
      href={action.href}
      {...(action.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`group ${base} transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
    >
      {body}
    </a>
  );
}
