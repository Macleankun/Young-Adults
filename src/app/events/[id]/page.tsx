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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const ev = await getMergedEventById(id);
  if (!ev) return { title: "Event Not Found" };
  return {
    title: `${ev.title} — Ministry Event`,
    description: `${ev.category} · ${ev.date} at ${ev.location}. ${ev.description}`,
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

  return (
    <div className="animate-fade-up flex flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5D66] transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Ministry Events</span>
        </Link>

        <ShareWhatsAppButton
          message={`Check out "${ev.title}" (${ev.date} · ${ev.location}) with LCC Young Adults:`}
          path={`/events/${ev.id}`}
          targetId={ev.id}
          trackLabel={`Shared Event: ${ev.title}`}
        />
      </div>

      <section className="editorial-card p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
          <span className="text-gold">{ev.category}</span>
          {ev.isPopular && (
            <>
              <span className="text-[#C8C3B8]">·</span>
              <span className="text-[#7A1624]">Most Popular</span>
            </>
          )}
        </div>

        <h1 className="mt-2.5 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
          {ev.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-hairline py-3.5 text-xs text-[#5A5D66]">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Calendar className="h-3.5 w-3.5 text-[#7A7E87]" />
            {ev.date}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Clock className="h-3.5 w-3.5 text-[#7A7E87]" />
            {ev.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            {ev.location}
          </span>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#3F434C] sm:text-base">
          {ev.description}
        </p>
      </section>

      {ev.googlePhotosLink && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-obsidian p-6 text-center text-white sm:flex-row sm:text-left">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-light">
              Photo Archive
            </p>
            <h2 className="mt-1 text-base font-bold text-white">
              Official Event Google Photos Album
            </h2>
            <p className="mt-0.5 text-xs text-neutral-400">
              View and download all pictures from this gathering.
            </p>
          </div>
          <TrackedExternalLink
            href={ev.googlePhotosLink}
            eventName="open_photo_album"
            label={`Photo Album: ${ev.title}`}
            targetId={ev.id}
            className="btn-gold inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
          >
            <span>Open Album</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </TrackedExternalLink>
        </div>
      )}

      <InteractiveEngagement
        targetType="event"
        targetId={ev.id}
        title={ev.title}
        showRatings={!upcoming}
        initialRating={initialRating}
        initialNotes={initialNotes}
      />
    </div>
  );
}
