import type { Metadata } from "next";
import { BookOpen, MapPin } from "lucide-react";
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
    <div className="animate-fade-up flex flex-col gap-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
            <BookOpen className="h-6 w-6 text-amber-400" />
            Bible Studies Archive
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Explore interactive youth Bible study sessions, click verses to read
            in full, leave anonymous Shoe Box questions, and suggest 2027 topics.
          </p>
        </div>

        <TrackedExternalLink
          href={VENUES.church.mapsUrl}
          eventName="open_directions"
          targetId="church-studies"
          label="Google Maps: Lilongwe Central SDA Church"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-amber-500/40 hover:text-amber-300"
        >
          <MapPin className="h-3.5 w-3.5 text-amber-400" />
          <span>Church Directions</span>
        </TrackedExternalLink>
      </header>

      <StudiesExplorer studies={studies} ratingsMap={ratingsMap} />

      <TopicSuggestionBox />
    </div>
  );
}
