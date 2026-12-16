import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { isEventUpcoming } from "@/data/events";
import { getAllEvents, getAllRatingsMap } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ministry Events & Gatherings",
  description:
    "Explore upcoming and past Lilongwe Central SDA Young Adults events, fellowship hikes, picnics, vespers, and the Year-End Dinner.",
};

function parseDateParts(dateStr: string): { top: string; bottom: string } {
  const match = dateStr.match(/(\d{1,2})\w*\s+([A-Za-z]{3,9})/);
  if (match) {
    return {
      top: match[1].padStart(2, "0"),
      bottom: match[2].slice(0, 3).toUpperCase(),
    };
  }
  const monthMatch = dateStr.match(/([A-Za-z]{3,9})\s+(\d{1,2})/);
  if (monthMatch) {
    return {
      top: monthMatch[2].padStart(2, "0"),
      bottom: monthMatch[1].slice(0, 3).toUpperCase(),
    };
  }
  return { top: "—", bottom: dateStr.slice(0, 3).toUpperCase() };
}

export default async function EventsPage() {
  const [events, ratingsMap] = await Promise.all([
    getAllEvents(),
    getAllRatingsMap(),
  ]);

  return (
    <div className="animate-fade-up flex flex-col gap-9">
      <header className="border-b border-hairline pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
          Calendar &amp; Fellowship
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
          Ministry Events &amp;{" "}
          <span className="font-serif font-normal italic">Gatherings</span>
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#5A5D66]">
          Explore our upcoming End of Year Youth Dinner and revisit memories
          from recent fellowship gatherings.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {events.map((ev) => {
          const upcoming = isEventUpcoming(ev);
          const rating = ratingsMap[`event:${ev.id}`];
          const href = ev.isDinner ? "/dinner" : `/events/${ev.id}`;
          const dp = parseDateParts(ev.date);

          return (
            <Link
              key={ev.id}
              href={href}
              className="editorial-card editorial-card-interactive group flex flex-col justify-between overflow-hidden"
            >
              <div className="flex flex-col gap-4 p-6">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border text-center ${
                      upcoming
                        ? "border-[#7A1624]/25 bg-[#7A1624]/[0.06] text-[#7A1624]"
                        : "border-hairline bg-well text-ink"
                    }`}
                  >
                    <span className="font-mono text-lg font-bold leading-none">
                      {dp.top}
                    </span>
                    <span
                      className={`mt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${
                        upcoming ? "text-[#7A1624]" : "text-[#6B707A]"
                      }`}
                    >
                      {dp.bottom}
                    </span>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-[10.5px] font-semibold uppercase tracking-[0.12em] ${
                        upcoming ? "text-[#7A1624]" : "text-gold"
                      }`}
                    >
                      {upcoming ? "Upcoming" : ev.category}
                    </span>
                    <div className="mt-0.5 font-mono text-[11px] text-[#7A7E87]">
                      {ev.date}
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-bold tracking-[-0.02em] text-ink transition group-hover:text-gold">
                    {ev.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-[#5A5D66]">
                    {ev.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#6B707A]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-gold" />
                    {ev.location}
                  </span>
                  {rating && rating.count > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-ink">
                      <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                      {rating.average.toFixed(1)} ({rating.count})
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-hairline bg-paper/60 px-6 py-3.5 text-xs font-semibold text-ink">
                <span>
                  {upcoming
                    ? "Full Details, Posters & RSVP"
                    : ev.googlePhotosLink
                    ? "Album & Shoe Box"
                    : "View Memories"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
