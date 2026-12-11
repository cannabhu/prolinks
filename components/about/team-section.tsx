import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { getTeam } from "@/lib/projects";
import { TeamCard } from "./team-card";

export function TeamSection() {
  const team = getTeam();

  return (
    <section id="team" aria-labelledby="team-heading" className="scroll-mt-16 md:scroll-mt-20 py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHeading label="Team" heading="Meet the team" id="team-heading" />
        <ul className="mt-12 grid items-start gap-8 md:grid-cols-2">
          {team.map((member) => (
            <Reveal key={member.slug} as="li">
              <TeamCard member={member} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
