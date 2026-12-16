import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { isEventUpcoming } from "@/data/events";
import { getAllEvents, getAllRatingsMap } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events & Gatherings",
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
  return { top: "26", bottom: dateStr.slice(0, 3).toUpperCase() };
}

export default async function EventsPage() {
  const [events, ratingsMap] = await Promise.all([
    getAllEvents(),
    getAllRatingsMap(),
  ]);

  return (
    <div className="animate-fade-up flex flex-col gap-10">
      <header className="border-b border-hairline pb-5">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.65rem]">
          Events &amp; Gatherings
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#466070]">
          Details for our upcoming End of Year Youth Dinner and photo albums
          from recent gatherings.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {events.map((ev, idx) => {
          const upcoming = isEventUpcoming(ev);
          const rating = ratingsMap[`event:${ev.id}`];
          const href = ev.isDinner ? "/dinner" : `/events/${ev.id}`;
          const dp = parseDateParts(ev.date);

          return (
            <Link
              key={ev.id}
              href={href}
              className={`editorial-card editorial-card-interactive group flex flex-col justify-between p-6 ${
                idx === 0 ? "lg:col-span-7" : idx === 1 ? "lg:col-span-5" : "lg:col-span-6"
              }`}
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex shrink-0 flex-col items-center justify-center rounded-lg px-3.5 py-2 text-center ${
                      upcoming
                        ? "bg-copper/12 text-copper"
                        : "bg-paper text-ink"
                    }`}
                  >
                    <span className="font-heading text-lg font-semibold leading-none tabular-nums">
                      {dp.top}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide">
                      {dp.bottom}
                    </span>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-xs font-semibold ${
                        upcoming ? "text-copper" : "text-[#546E7E]"
                      }`}
                    >
                      {upcoming ? "Upcoming" : ev.category}
                    </span>
                    <div className="mt-0.5 text-xs tabular-nums text-[#546E7E]">
                      {ev.date}
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="font-heading text-xl font-semibold text-ink transition group-hover:text-copper">
                    {ev.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#466070]">
                    {ev.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#546E7E]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-copper" />
                    {ev.location}
                  </span>
                  {rating && rating.count > 0 && (
                    <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                      <Star className="h-3.5 w-3.5 fill-copper text-copper" />
                      {rating.average.toFixed(1)} ({rating.count})
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4 text-xs font-semibold text-ink">
                <span>
                  {upcoming
                    ? "Details, Posters & RSVP"
                    : ev.googlePhotosLink
                    ? "Photo Album & Shoe Box"
                    : "View Details"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
