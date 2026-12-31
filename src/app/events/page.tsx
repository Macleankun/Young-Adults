import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, Star } from "lucide-react";
import { isEventUpcoming } from "@/data/events";
import { getAllEvents, getAllRatingsMap } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events & Gatherings",
  description:
    "Documentary lookbook of Lilongwe Central SDA Young Adults hikes, picnics, vespers, and our concluded 2026 End of Year Youth Dinner.",
};

const EVENT_PHOTOS: Record<string, string> = {
  "end-of-year-dinner": "/images/dinner-invite.jpg",
  vespers: "/images/gallery/masks-we-wear-1.webp",
  "youth-hike": "/images/gallery/youth-hike-2.webp",
  "youth-picnic": "/images/gallery/youth-picnic-1.webp",
};

export default async function EventsPage() {
  const [events, ratingsMap] = await Promise.all([
    getAllEvents(),
    getAllRatingsMap(),
  ]);

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Bunda Mountain Lookbook Hero */}
      <section className="relative w-full overflow-hidden bg-[#0A0B0E] pb-16 pt-28 text-white sm:pb-20 sm:pt-36">
        <img
          src="/images/gallery/youth-hike-2.webp"
          alt="Young adults hiking Bunda Mountain"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/65 to-[#0A0B0E]/55"
        />

        <div className="relative z-10 mx-auto max-w-[1360px] space-y-3 px-5 sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
            Fellowship Lookbook · Area 14 &amp; Beyond
          </p>
          <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-7xl">
            Events &amp; Gatherings
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Hikes up Bunda Mountain, afternoons at the Botanical Garden, Friday
            vespers, and memories from our 2026 End of Year Youth Dinner.
          </p>
        </div>
      </section>

      {/* Crisp Light Photographic Lookbook Grid */}
      <section className="w-full bg-[#F6F2EB] py-14 text-[#111215] sm:py-20">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-5 sm:px-8 lg:grid-cols-2">
          {events.map((ev) => {
            const upcoming = isEventUpcoming(ev);
            const rating = ratingsMap[`event:${ev.id}`];
            const href = ev.isDinner ? "/dinner" : `/events/${ev.id}`;
            const photo =
              EVENT_PHOTOS[ev.id] || "/images/gallery/youth-picnic-1.webp";

            return (
              <article
                key={ev.id}
                className="tile-zoom group flex flex-col bg-white p-5"
              >
                <Link
                  href={href}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0A0B0E]"
                >
                  <img
                    src={photo}
                    alt={ev.title}
                    className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] ${
                      ev.isDinner ? "object-top" : "object-center"
                    }`}
                  />
                  <span
                    className={`absolute left-3.5 top-3.5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white ${
                      ev.isDinner
                        ? "bg-emerald-700"
                        : upcoming
                          ? "bg-[#B8281E]"
                          : "bg-[#0A0B0E]/90"
                    }`}
                  >
                    {ev.isDinner
                      ? "Concluded · Recap"
                      : upcoming
                        ? "Upcoming"
                        : ev.category}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col justify-between gap-5 pt-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6D7078]">
                      <span>{ev.date}</span>
                      {rating && rating.count > 0 && (
                        <span className="inline-flex items-center gap-1 text-[#111215]">
                          <Star className="h-3.5 w-3.5 fill-[#B8281E] text-[#B8281E]" />
                          {rating.average.toFixed(1)} ({rating.count})
                        </span>
                      )}
                    </div>
                    <Link href={href}>
                      <h2 className="font-display text-3xl font-extrabold uppercase italic leading-tight tracking-[0.02em] text-[#111215] transition group-hover:text-[#B8281E]">
                        {ev.title}
                      </h2>
                    </Link>
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#52555D]">
                      {ev.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E3DC] pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#52555D]">
                      <MapPin className="h-3.5 w-3.5 text-[#B8281E]" />
                      {ev.location}
                    </span>
                    <div className="flex items-center gap-4 font-bold uppercase tracking-[0.1em]">
                      {ev.googlePhotosLink && (
                        <a
                          href={ev.googlePhotosLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#6D7078] transition hover:text-[#111215]"
                        >
                          <span>Album</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1 text-[#111215] transition hover:text-[#B8281E]"
                      >
                        <span>{ev.isDinner ? "View Recap" : "Explore"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
