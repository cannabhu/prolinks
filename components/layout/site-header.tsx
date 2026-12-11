import { HeaderShell } from "@/components/layout/header-shell";
import { ContactLink } from "@/components/layout/contact-link";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NavLinks } from "@/components/layout/nav-links";
import { Wordmark } from "@/components/ui/wordmark";
import { getContactActions } from "@/lib/contact-links";

export function SiteHeader() {
  const actions = getContactActions();
  const call = actions.find((action) => action.kind === "call");

  return (
    <HeaderShell>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-8">
        <Wordmark />
        <div className="hidden items-center gap-4 md:flex">
          <NavLinks />
          {call && <ContactLink action={call} variant="pill" />}
        </div>
        <MobileMenu actions={actions} />
      </div>
    </HeaderShell>
  );
}
