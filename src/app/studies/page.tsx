import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { StudiesExplorer } from "@/components/StudiesExplorer";
import { TopicSuggestionBox } from "@/components/TopicSuggestionBox";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { VENUES } from "@/data/site";
import { getAllRatingsMap, getAllStudies } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bible Studies",
  description:
    "Explore Lilongwe Central SDA Young Adults Bible study notes, clickable scriptures, photo albums, ratings, topic suggestions, and anonymous Shoe Box Q&A.",
};

export default async function StudiesPage() {
  const [studies, ratingsMap] = await Promise.all([
    getAllStudies(),
    getAllRatingsMap(),
  ]);

  return (
    <div className="animate-fade-up flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
            Bible Studies
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#466070]">
            Browse past youth Bible study sessions, tap any verse to read it in
            full, leave an anonymous Shoe Box question, or suggest a 2027 topic.
          </p>
        </div>

        <TrackedExternalLink
          href={VENUES.church.mapsUrl}
          eventName="open_directions"
          targetId="church-studies"
          label="Google Maps: Lilongwe Central SDA Church"
          className="btn-outline inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
        >
          <MapPin className="h-3.5 w-3.5 text-gold" />
          <span>Church Directions</span>
        </TrackedExternalLink>
      </header>

      <StudiesExplorer studies={studies} ratingsMap={ratingsMap} />

      <TopicSuggestionBox />
    </div>
  );
}
