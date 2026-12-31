import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { StudiesExplorer } from "@/components/StudiesExplorer";
import { StudyTopicVoter } from "@/components/StudyTopicVoter";
import { TopicSuggestionBox } from "@/components/TopicSuggestionBox";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { VENUES } from "@/data/site";
import {
  getAllRatingsMap,
  getAllStudies,
  listVotableTopics,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bible Studies",
  description:
    "Explore Lilongwe Central SDA Young Adults Bible study notes, real ice breakers, clickable scriptures, room Q&A, photo albums, and anonymous Shoe Box questions.",
};

export default async function StudiesPage() {
  const [studies, ratingsMap, initialTopics] = await Promise.all([
    getAllStudies(),
    getAllRatingsMap(),
    listVotableTopics(),
  ]);

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Documentary Photo Hero */}
      <section className="relative w-full overflow-hidden bg-[#0A0B0E] pb-14 pt-28 text-white sm:pb-20 sm:pt-36">
        <img
          src="/images/gallery/courtship-1.webp"
          alt="Lilongwe Central SDA Young Adults outdoor Bible study circle"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/65 to-[#0A0B0E]/60"
        />

        <div className="relative z-10 mx-auto flex max-w-[1360px] flex-col justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
              Sabbath Afternoon Archive · {studies.length} Sessions
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-7xl">
              Bible Studies
            </h1>
            <p className="text-sm leading-relaxed text-white/75 sm:text-base">
              Real conversations under the trees at Lilongwe Central — complete
              with our actual ice breakers, scriptures read, questions asked in
              the room, and anonymous Shoe Box Q&amp;A.
            </p>
          </div>

          <TrackedExternalLink
            href={VENUES.church.mapsUrl}
            eventName="open_directions"
            targetId="church-studies"
            label="Google Maps: Lilongwe Central SDA Church"
            className="inline-flex h-11 w-fit items-center gap-2 border border-white/25 bg-white/10 px-5 text-xs font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
          >
            <MapPin className="h-4 w-4 text-[#B8281E]" />
            <span>Area 14 Directions</span>
          </TrackedExternalLink>
        </div>
      </section>

      {/* Crisp Light Photographic Mat Grid */}
      <section className="w-full bg-[#F6F2EB] py-14 text-[#111215] sm:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <StudiesExplorer studies={studies} ratingsMap={ratingsMap} />
        </div>
      </section>

      {/* Dark Stage Band for Interactive Topic Voter + Private Topic Suggestion */}
      <section className="w-full border-t border-white/10 bg-[#0E1015] py-16 sm:py-20">
        <div className="mx-auto max-w-[1180px] space-y-14 px-5 sm:px-8">
          <StudyTopicVoter initialTopics={initialTopics} />
          <div className="border-t border-white/10 pt-12">
            <TopicSuggestionBox />
          </div>
        </div>
      </section>
    </div>
  );
}
