import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { VideoPlayer } from "@/components/work/video-player";
import { getVideos } from "@/lib/media";
import type { Project } from "@/types/content";

export function ProjectVideos({ project }: { project: Project }) {
  const videos = getVideos(project.slug);
  if (videos.length === 0) return null;

  return (
    <section aria-labelledby="video-heading" className="py-12 md:py-20">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          label="Project"
          heading={videos.length === 1 ? "Video" : "Videos"}
          id="video-heading"
        />
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-start">
          {videos.map((video) => (
            <Reveal
              key={video.name}
              className={
                video.width >= video.height
                  ? "w-full md:flex-[2]"
                  : "mx-auto w-full max-w-sm md:mx-0 md:flex-1"
              }
            >
              <VideoPlayer media={video} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
