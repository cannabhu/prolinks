import { Building2, ClipboardList, HardHat, KeyRound, Layers, PencilRuler, type LucideIcon } from "lucide-react";

// Keys are the exact `company.capabilities` strings.
export const capabilityIcons: Record<string, LucideIcon> = {
  "architectural design": PencilRuler,
  "project management": ClipboardList,
  "construction and supervision": HardHat,
  "turnkey project delivery": KeyRound,
  "BIM and digital design support": Layers,
};

export function capabilityIcon(name: string): LucideIcon {
  return capabilityIcons[name] ?? Building2;
}
