import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, MapPin } from "lucide-react";
import { InteractiveEngagement } from "@/components/InteractiveEngagement";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { EVENTS, isEventUpcoming } from "@/data/events";
import {
  getMergedEventById,
  getRatingSummary,
  listShoeBoxNotes,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

const EVENT_GALLERIES: Record<string, string[]> = {
  "youth-hike": [
    "/images/gallery/youth-hike-2.webp",
    "/images/gallery/youth-hike-1.webp",
    "/images/gallery/youth-hike-3.webp",
  ],
  "youth-picnic": [
    "/images/gallery/youth-picnic-1.webp",
    "/images/gallery/youth-picnic-2.webp",
    "/images/gallery/youth-picnic-3.webp",
  ],
  vespers: ["/images/gallery/masks-we-wear-1.webp"],
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const ev = await getMergedEventById(id);
  if (!ev) return { title: "Event Not Found" };
  return {
    title: `${ev.title} (Ministry Event)`,
    description: `${ev.category} on ${ev.date} at ${ev.location}. ${ev.description}`,
  };
}

export function generateStaticParams() {
  return EVENTS.filter((e) => !e.isDinner).map((e) => ({ id: e.id }));
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ev = await getMergedEventById(id);
  if (!ev) notFound();
  if (ev.isDinner) redirect("/dinner");

  const upcoming = isEventUpcoming(ev);
  const [initialRating, initialNotes] = await Promise.all([
    getRatingSummary("event", ev.id),
    listShoeBoxNotes("event", ev.id),
  ]);
  const photos = EVENT_GALLERIES[ev.id] || ["/images/gallery/youth-picnic-1.webp"];

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Event Cover */}
      <section className="relative w-full overflow-hidden bg-[#0A0B0E] pb-16 pt-24 text-white sm:pb-20 sm:pt-32">
        <img
          src={photos[0]}
          alt={ev.title}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/70 to-[#0A0B0E]/55"
        />

        <div className="relative z-10 mx-auto max-w-[1180px] space-y-6 px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white/75 transition hover:text-[#DC3F27]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Events</span>
            </Link>

            <ShareWhatsAppButton
              message={`Check out "${ev.title}" (${ev.date} at ${ev.location}) with LCC Young Adults:`}
              path={`/events/${ev.id}`}
              targetId={ev.id}
              trackLabel={`Shared Event: ${ev.title}`}
            />
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F27D63]">
              {ev.category}
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.94] text-white sm:text-7xl">
              {ev.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              {ev.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-white/15 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-white/75">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-[#DC3F27]" />
              {ev.date}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-white/50" />
              {ev.time}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#DC3F27]" />
              {ev.location}
            </span>
          </div>

          {ev.googlePhotosLink && (
            <TrackedExternalLink
              href={ev.googlePhotosLink}
              eventName="open_photo_album"
              label={`Photo Album: ${ev.title}`}
              targetId={ev.id}
              className="btn-copper inline-flex h-11 items-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em]"
            >
              <span>Open Full Google Photos Album</span>
              <ArrowRight className="h-4 w-4" />
            </TrackedExternalLink>
          )}
        </div>
      </section>

      {/* Real Event Photo Triptych */}
      {photos.length > 1 && (
        <section className="w-full bg-[#111318] py-12">
          <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-4 px-5 sm:grid-cols-3 sm:px-8">
            {photos.map((src, i) => (
              <div
                key={src}
                className="aspect-[4/3] overflow-hidden bg-black ring-1 ring-white/10"
              >
                <img
                  src={src}
                  alt={`${ev.title} photo ${i + 1}`}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Ratings & Shoe Box */}
      <section className="w-full bg-[#F4F3EF] py-14 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <InteractiveEngagement
            targetType="event"
            targetId={ev.id}
            title={ev.title}
            showRatings={!upcoming}
            initialRating={initialRating}
            initialNotes={initialNotes}
          />
        </div>
      </section>
    </div>
  );
}
