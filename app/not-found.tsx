import { PageTransition } from "@/components/motion/page-transition";
import { PillCta } from "@/components/ui/pill-cta";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";

export default function NotFound() {
  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-20 md:py-28">
        <SectionHeading as="h1" label="404" heading="Page not found" />
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <PillCta href="/">Back to home</PillCta>
          <TextLink href="/work">View our work</TextLink>
        </div>
      </div>
    </PageTransition>
  );
}
