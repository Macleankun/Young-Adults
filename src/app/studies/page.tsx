import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { StudiesExplorer } from "@/components/StudiesExplorer";
import { TopicSuggestionBox } from "@/components/TopicSuggestionBox";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { VENUES } from "@/data/site";
import { getAllRatingsMap, getAllStudies } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bible Studies Archive",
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
            Scripture &amp; Discussion
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
            Bible Studies{" "}
            <span className="font-serif font-normal italic">Archive</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#5A5D66]">
            Explore youth Bible study sessions, tap scriptures to read in full,
            leave anonymous Shoe Box questions, and suggest 2027 topics.
          </p>
        </div>

        <TrackedExternalLink
          href={VENUES.church.mapsUrl}
          eventName="open_directions"
          targetId="church-studies"
          label="Google Maps: Lilongwe Central SDA Church"
          className="btn-outline inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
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
