import Link from "next/link";
import { MediaImage } from "@/components/ui/media-image";
import type { GeneratedMedia, Sector } from "@/types/content";

type SectorCardProps = { sector: Sector; count: number; image: GeneratedMedia };

export function SectorCard({ sector, count, image }: SectorCardProps) {
  return (
    <Link
      href={`/work?sector=${sector}`}
      className="group block rounded-2xl bg-base transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <div className="aspect-[4/3] rounded-xl overflow-hidden">
        <MediaImage
          media={image}
          sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 100vw"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="px-1 pt-4 pb-2">
        <p className="font-display text-xl md:text-2xl font-extrabold capitalize">{sector}</p>
        <p className="text-copy">{count === 1 ? `${count} project` : `${count} projects`}</p>
      </div>
    </Link>
  );
}
