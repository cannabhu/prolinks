import { ChevronDown } from "lucide-react";
import { getInitials } from "@/lib/team";
import type { TeamMember } from "@/types/content";

const LABEL = "font-display text-lg font-extrabold uppercase text-ink";

function ProfileList({ label, items }: { label: string; items: readonly string[] | undefined }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <h4 className={LABEL}>{label}</h4>
      <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-copy marker:text-copy-subtle">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function TeamCard({ member }: { member: TeamMember }) {
  const [firstBio, ...restBio] = member.bio;

  return (
    <article id={member.slug} className="scroll-mt-24 rounded-2xl bg-base p-6 md:p-8 shadow-sm border border-surface">
      <div className="flex items-center gap-5">
        <div
          aria-hidden="true"
          className="flex size-[72px] shrink-0 items-center justify-center rounded-full bg-brand font-display text-2xl font-extrabold text-on-brand"
        >
          {getInitials(member.name)}
        </div>
        <div>
          <h3 className="font-display text-xl md:text-2xl font-extrabold uppercase leading-tight">{member.name}</h3>
          <p className="mt-1 text-copy">{member.title}</p>
        </div>
      </div>
      {firstBio ? <p className="mt-6 text-copy">{firstBio}</p> : null}
      <details className="group mt-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full font-display font-bold uppercase text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
          Full profile
          <ChevronDown
            aria-hidden="true"
            className="size-5 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <div className="mt-4 flex flex-col gap-6">
          {restBio.length > 0 ? (
            <div className="flex flex-col gap-4">
              {restBio.map((paragraph) => (
                <p key={paragraph} className="text-copy">
                  {paragraph}
                </p>
              ))}
            </div>
          ) : null}
          <ProfileList label="Qualifications" items={member.qualifications} />
          <ProfileList label="Responsibilities" items={member.responsibilities} />
          <ProfileList label="Experience" items={member.experience} />
          {member.focus ? (
            <div>
              <h4 className={LABEL}>Focus</h4>
              <p className="mt-2 text-copy">{member.focus}</p>
            </div>
          ) : null}
        </div>
      </details>
    </article>
  );
}
