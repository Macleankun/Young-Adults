import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
} from "lucide-react";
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
    <div className="animate-fade-up flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-400 transition hover:text-amber-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Ministry Events
        </Link>

        <ShareWhatsAppButton
          message={`Check out "${ev.title}" (${ev.date} · ${ev.location}) with LCC Young Adults:`}
          path={`/events/${ev.id}`}
          targetId={ev.id}
          trackLabel={`Shared Event: ${ev.title}`}
        />
      </div>

      <section className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:p-7">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-md border border-blue-500/30 bg-blue-500/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-blue-400">
            {ev.category}
          </span>
          {ev.isPopular && (
            <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
              Most Popular
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
          {ev.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {ev.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {ev.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            {ev.location}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
          {ev.description}
        </p>
      </section>

      {ev.googlePhotosLink && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-slate-950 p-5 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-400">
              <Sparkles className="h-4 w-4" />
              Official Event Google Photos Album
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              View and download all pictures from this gathering.
            </p>
          </div>
          <TrackedExternalLink
            href={ev.googlePhotosLink}
            eventName="open_photo_album"
            label={`Photo Album: ${ev.title}`}
            targetId={ev.id}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-black text-slate-950 transition hover:bg-amber-400"
          >
            Open Album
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
