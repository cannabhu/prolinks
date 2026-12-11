import { MapPin } from "lucide-react";
import { TextLink } from "@/components/ui/text-link";
import { directionsHref } from "@/lib/contact-links";

export function OfficeCard({ address }: { address: string }) {
  const href = directionsHref(address);
  if (href === null) return null;
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-surface p-6 md:p-8">
      <MapPin className="size-6 text-ink" aria-hidden="true" />
      <h2 className="font-display text-xl md:text-2xl font-extrabold uppercase text-ink">Office</h2>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="whitespace-pre-line text-copy text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {address}
      </a>
      <TextLink href={href} external>
        Get directions
      </TextLink>
    </div>
  );
}
