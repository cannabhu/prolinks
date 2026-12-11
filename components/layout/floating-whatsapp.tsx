import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import type { ContactAction } from "@/lib/contact-links";

export function FloatingWhatsApp({ actions }: { actions: ContactAction[] }) {
  const whatsapp = actions.find((action) => action.kind === "whatsapp");
  if (!whatsapp?.href) return null;
  return (
    <a
      href={whatsapp.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 hidden size-14 items-center justify-center rounded-full bg-brand text-on-brand shadow-[0_8px_24px_-6px_var(--color-brand)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:flex"
    >
      <WhatsAppIcon className="size-6" />
    </a>
  );
}
