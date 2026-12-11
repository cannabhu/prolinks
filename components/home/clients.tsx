import { Reveal } from "@/components/motion/reveal";
import { getClientNamesToShow } from "@/lib/home";

export function Clients() {
  const names = getClientNamesToShow();
  if (names.length === 0) return null;

  return (
    <section
      id="clients"
      aria-labelledby="clients-heading"
      className="scroll-mt-16 md:scroll-mt-20 pb-20 md:pb-28"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <p
          id="clients-heading"
          className="text-center font-display text-xl font-medium uppercase tracking-tight"
        >
          Clients
        </p>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-12 gap-y-6">
          {names.map((name) => (
            <Reveal as="li" key={name}>
              <span className="font-display text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-copy">
                {name}
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
