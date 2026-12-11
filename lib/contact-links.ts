import { isTodo } from "@/lib/content";
import { getSiteConfig } from "@/lib/projects";
import type { SiteConfig } from "@/types/content";

export type ContactActionKind = "call" | "whatsapp" | "email";

export type ContactAction = {
  kind: ContactActionKind;
  /** UI text: "Call", "WhatsApp" or "Email". */
  label: string;
  /** `null` while the value in `content/site.ts` is unset. */
  href: string | null;
  /** The raw phone or email value, or the string "WhatsApp". */
  display: string;
};

/** `"+234 803 123 4567"` → `"tel:+2348031234567"`. `null` for `"TODO"` or when there are no digits. */
export function telHref(phone: string): string | null {
  if (isTodo(phone)) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 0) return null;
  return `tel:${phone.trim().startsWith("+") ? "+" : ""}${digits}`;
}

export function mailtoHref(email: string): string | null {
  if (isTodo(email)) return null;
  return `mailto:${email}`;
}

export function whatsappHref(number: string, message?: string): string | null {
  if (isTodo(number)) return null;
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** A plain Google Maps search link: no embed, no API key. `null` for `"TODO"` or an empty string. */
export function directionsHref(address: string): string | null {
  if (isTodo(address) || address.trim() === "") return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim().replace(/,?\s*\n\s*/g, ", "))}`;
}

/**
 * The contact actions that should render, in the order Call, WhatsApp, Email.
 * An action is included when it has an href, or in development (so unset ones show as disabled).
 */
export function getContactActions(site: SiteConfig = getSiteConfig()): ContactAction[] {
  const all: ContactAction[] = [
    { kind: "call", label: "Call", href: telHref(site.phone), display: site.phone },
    {
      kind: "whatsapp",
      label: "WhatsApp",
      href: whatsappHref(site.whatsapp, site.whatsappMessage),
      display: "WhatsApp",
    },
    { kind: "email", label: "Email", href: mailtoHref(site.email), display: site.email },
  ];
  const isDev = process.env.NODE_ENV !== "production";
  return all.filter((action) => action.href !== null || isDev);
}
