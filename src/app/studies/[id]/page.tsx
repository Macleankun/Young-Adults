import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Sparkles,
  User,
} from "lucide-react";
import { InteractiveEngagement } from "@/components/InteractiveEngagement";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { STUDIES } from "@/data/studies";
import { parseBibleVerses } from "@/lib/bible";
import {
  getMergedStudyById,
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
  const study = await getMergedStudyById(id);
  if (!study) {
    return { title: "Bible Study Not Found" };
  }
  return {
    title: `${study.title} — Bible Study`,
    description: `${study.subheading}. Led by ${study.ledBy} (${study.date}). Key Verses: ${study.verses}.`,
  };
}

export function generateStaticParams() {
  return STUDIES.map((study) => ({ id: study.id }));
}

export default async function StudyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const study = await getMergedStudyById(id);
  if (!study) notFound();

  const [initialRating, initialNotes] = await Promise.all([
    getRatingSummary("study", study.id),
    listShoeBoxNotes("study", study.id),
  ]);

  const parsedVerses = parseBibleVerses(study.verses);

  return (
    <div className="animate-fade-up flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/studies"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-400 transition hover:text-amber-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Bible Studies Archive
        </Link>

        <ShareWhatsAppButton
          message={`Check out our LCC Young Adults Bible Study: "${study.title}" (Key Verses: ${study.verses}):`}
          path={`/studies/${study.id}`}
          targetId={study.id}
          trackLabel={`Shared Study: ${study.title}`}
        />
      </div>

      <section className="rounded-3xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:p-7">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
            {study.topic}
          </span>
          {study.tag && (
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
              {study.tag}
            </span>
          )}
          {study.isPopular && (
            <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
              Most Popular
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-black text-white sm:text-4xl">
          {study.title}
        </h1>
        {study.subheading && (
          <p className="mt-1 text-sm font-semibold text-amber-200/90 sm:text-base">
            {study.subheading}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 px-2.5 py-1 text-amber-200">
            <User className="h-3.5 w-3.5" />
            Led by: {study.ledBy}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {study.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {study.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            {study.location}
          </span>
        </div>
      </section>

      {study.googlePhotosLink && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-slate-950 p-5 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-400">
              <Sparkles className="h-4 w-4" />
              Official Google Photos Album Available
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Explore and download all pictures and moments from this session
              directly on Google Photos.
            </p>
          </div>
          <TrackedExternalLink
            href={study.googlePhotosLink}
            eventName="open_photo_album"
            label={`Photo Album: ${study.title}`}
            targetId={study.id}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-black text-slate-950 transition hover:bg-amber-400"
          >
            Open Album
            <ArrowRight className="h-3.5 w-3.5" />
          </TrackedExternalLink>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-400">
              <BookMarked className="h-4 w-4" />
              Key Verses (Tap to Read)
            </h2>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {parsedVerses.map((v) => (
                <TrackedExternalLink
                  key={v.reference}
                  href={v.url}
                  eventName="open_scripture"
                  label={`Scripture: ${v.reference}`}
                  targetId={study.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/20 hover:text-white"
                >
                  <span>{v.reference}</span>
                  <ExternalLink className="h-3 w-3 opacity-80" />
                </TrackedExternalLink>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-400">
              <MessageCircle className="h-4 w-4" />
              Ice Breaker
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {study.iceBreaker}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Key Points Discussed
          </h2>
          <ul className="space-y-3">
            {study.keyPoints.map((pt, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
              >
                <span className="mt-0.5 font-black text-emerald-500">•</span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <InteractiveEngagement
        targetType="study"
        targetId={study.id}
        title={study.title}
        showRatings={true}
        initialRating={initialRating}
        initialNotes={initialNotes}
      />
    </div>
  );
}
