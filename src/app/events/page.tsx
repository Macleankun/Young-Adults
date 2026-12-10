import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Sparkles, Star } from "lucide-react";
import { isEventUpcoming } from "@/data/events";
import { getAllEvents, getAllRatingsMap } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ministry Events & Gatherings",
  description:
    "Explore upcoming and past Lilongwe Central SDA Young Adults events, fellowship hikes, picnics, vespers, and the Year-End Dinner.",
};

export default async function EventsPage() {
  const [events, ratingsMap] = await Promise.all([
    getAllEvents(),
    getAllRatingsMap(),
  ]);

  return (
    <div className="animate-fade-up flex flex-col gap-7">
      <header className="border-b border-slate-800 pb-4">
        <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
          <Calendar className="h-6 w-6 text-blue-400" />
          Ministry Events &amp; Gatherings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Explore our upcoming End of Year Youth Dinner and revisit memories
          from recent fellowship gatherings.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {events.map((ev) => {
          const upcoming = isEventUpcoming(ev);
          const rating = ratingsMap[`event:${ev.id}`];
          const href = ev.isDinner ? "/dinner" : `/events/${ev.id}`;

          return (
            <Link
              key={ev.id}
              href={href}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-xl transition hover:-translate-y-0.5 hover:border-blue-500/45"
            >
              <div>
                <div
                  className={`flex h-32 items-center justify-center ${
                    upcoming
                      ? "bg-gradient-to-br from-amber-500/20 via-slate-900 to-slate-950"
                      : "bg-gradient-to-br from-blue-500/20 via-slate-900 to-slate-950"
                  }`}
                >
                  {upcoming ? (
                    <Sparkles className="h-11 w-11 text-amber-400/70" />
                  ) : (
                    <Calendar className="h-11 w-11 text-slate-700" />
                  )}
                </div>

                <div className="flex flex-col gap-2.5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                          upcoming
                            ? "bg-amber-500 text-slate-950"
                            : "border border-blue-500/30 bg-blue-500/15 text-blue-400"
                        }`}
                      >
                        {upcoming ? "Upcoming" : ev.category}
                      </span>
                      {ev.isPopular && (
                        <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      {ev.date}
                    </span>
                  </div>

                  <h2 className="text-lg font-extrabold text-white transition group-hover:text-amber-300">
                    {ev.title}
                  </h2>

                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-300">
                    {ev.description}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" />
                      {ev.location}
                    </span>
                    {rating && rating.count > 0 && (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        {rating.average.toFixed(1)} ({rating.count})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-800 px-5 py-3.5 text-xs font-extrabold text-blue-400">
                <span>
                  {upcoming
                    ? "Full Details, Posters & RSVP"
                    : ev.googlePhotosLink
                    ? "Album & Shoe Box"
                    : "View Memories"}
                </span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
