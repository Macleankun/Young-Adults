import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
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
    <div className="animate-fade-up flex flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/studies"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5D66] transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Bible Studies Archive</span>
        </Link>

        <ShareWhatsAppButton
          message={`Check out our LCC Young Adults Bible Study: "${study.title}" (Key Verses: ${study.verses}):`}
          path={`/studies/${study.id}`}
          targetId={study.id}
          trackLabel={`Shared Study: ${study.title}`}
        />
      </div>

      <section className="editorial-card p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
          <span className="text-gold">{study.topic}</span>
          {study.tag && (
            <>
              <span className="text-[#C8C3B8]">·</span>
              <span className="text-[#5A5D66]">{study.tag}</span>
            </>
          )}
          {study.isPopular && (
            <>
              <span className="text-[#C8C3B8]">·</span>
              <span className="text-[#7A1624]">Most Popular</span>
            </>
          )}
        </div>

        <h1 className="mt-2.5 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
          {study.title}
        </h1>
        {study.subheading && (
          <p className="mt-2 font-serif text-lg italic text-[#5A5D66] sm:text-xl">
            {study.subheading}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-hairline pt-4 text-xs text-[#5A5D66]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <User className="h-3.5 w-3.5 text-gold" />
            Led by {study.ledBy}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Calendar className="h-3.5 w-3.5 text-[#7A7E87]" />
            {study.date}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Clock className="h-3.5 w-3.5 text-[#7A7E87]" />
            {study.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            {study.location}
          </span>
        </div>
      </section>

      {study.googlePhotosLink && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-obsidian p-6 text-center text-white sm:flex-row sm:text-left">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-light">
              Session Gallery
            </p>
            <h2 className="mt-1 text-base font-bold text-white">
              Official Google Photos Album Available
            </h2>
            <p className="mt-0.5 text-xs text-neutral-400">
              Explore and download pictures and moments from this session on
              Google Photos.
            </p>
          </div>
          <TrackedExternalLink
            href={study.googlePhotosLink}
            eventName="open_photo_album"
            label={`Photo Album: ${study.title}`}
            targetId={study.id}
            className="btn-gold inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
          >
            <span>Open Album</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </TrackedExternalLink>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          <div className="editorial-card p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
              Scripture Reading
            </p>
            <h2 className="mt-1 text-base font-bold text-ink">
              Key Verses (Tap to Read)
            </h2>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {parsedVerses.map((v) => (
                <TrackedExternalLink
                  key={v.reference}
                  href={v.url}
                  eventName="open_scripture"
                  label={`Scripture: ${v.reference}`}
                  targetId={study.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-ink hover:bg-well"
                >
                  <span>{v.reference}</span>
                  <ExternalLink className="h-3 w-3 text-[#7A7E87]" />
                </TrackedExternalLink>
              ))}
            </div>
          </div>

          <div className="editorial-card p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
              Opening Question
            </p>
            <h2 className="mt-1 text-base font-bold text-ink">Ice Breaker</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#464A54]">
              {study.iceBreaker}
            </p>
          </div>
        </div>

        <div className="editorial-card p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
            Discussion Notes
          </p>
          <h2 className="mt-1 text-base font-bold text-ink">
            Key Points Discussed
          </h2>
          <ul className="mt-4 space-y-3.5">
            {study.keyPoints.map((pt, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm leading-relaxed text-[#3F434C]"
              >
                <span className="mt-0.5 font-mono text-xs font-semibold text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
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
