import { Mail, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { PillCta, pillCtaClasses } from "@/components/ui/pill-cta";
import type { ContactAction } from "@/lib/contact-links";

const FIELD = { call: "phone", whatsapp: "whatsapp", email: "email" } as const;

type ContactLinkProps = {
  action: ContactAction;
  /** `ink` is for links on a `bg-ink` surface (focus ring in brand). */
  tone?: "light" | "ink";
  /** `pill` renders the brand pill CTA instead of a plain link. */
  variant?: "inline" | "pill";
  /** Show `action.display` (phone, email) instead of the label. */
  showDisplay?: boolean;
  className?: string;
};

export function ActionIcon({ kind }: { kind: ContactAction["kind"] }): ReactNode {
  if (kind === "call") return <Phone className="size-5" aria-hidden="true" />;
  if (kind === "email") return <Mail className="size-5" aria-hidden="true" />;
  return <WhatsAppIcon className="size-5" />;
}

export function ContactLink({
  action,
  tone = "light",
  variant = "inline",
  showDisplay = false,
  className = "",
}: ContactLinkProps) {
  const text = showDisplay ? action.display : action.label;
  const icon = <ActionIcon kind={action.kind} />;

  // Only reachable in development: production drops actions without an href.
  if (action.href === null) {
    const base =
      variant === "pill"
        ? `${pillCtaClasses} opacity-50 shadow-none hover:translate-y-0`
        : "inline-flex min-h-11 items-center gap-2 font-display font-bold uppercase tracking-tight opacity-50";
    return (
      <span
        aria-disabled="true"
        title={`TODO: set ${FIELD[action.kind]} in content/site.ts`}
        className={`${base} ${className}`}
      >
        {variant === "pill" ? (
          <>
            {text}
            {icon}
          </>
        ) : (
          <>
            {icon}
            {text}
          </>
        )}
      </span>
    );
  }

  if (variant === "pill") {
    return (
      <PillCta
        href={action.href}
        icon={icon}
        external={action.kind === "whatsapp"}
        className={className}
      >
        {text}
      </PillCta>
    );
  }

  const ring =
    tone === "ink"
      ? "focus-visible:outline-brand"
      : "focus-visible:outline-ink";
  return (
    <a
      href={action.href}
      {...(action.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex min-h-11 items-center gap-2 font-display font-bold uppercase tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 ${ring} ${className}`}
    >
      {icon}
      {text}
    </a>
  );
}
