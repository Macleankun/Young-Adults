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
    title: `${study.title} (Bible Study)`,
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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#466070] transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Bible Studies</span>
        </Link>

        <ShareWhatsAppButton
          message={`Check out our LCC Young Adults Bible Study: "${study.title}" (Key Verses: ${study.verses}):`}
          path={`/studies/${study.id}`}
          targetId={study.id}
          trackLabel={`Shared Study: ${study.title}`}
        />
      </div>

      <section className="editorial-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-well px-3 py-0.5 text-ink">
            {study.topic}
          </span>
          {study.tag && (
            <span className="rounded-full bg-paper px-3 py-0.5 text-[#466070]">
              {study.tag}
            </span>
          )}
          {study.isPopular && (
            <span className="rounded-full bg-crimson/10 px-3 py-0.5 text-crimson">
              Popular
            </span>
          )}
        </div>

        <h1 className="font-heading mt-3 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          {study.title}
        </h1>
        {study.subheading && (
          <p className="mt-1.5 text-base text-[#466070] sm:text-lg">
            {study.subheading}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-hairline pt-4 text-xs text-[#466070]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <User className="h-3.5 w-3.5 text-gold" />
            Led by {study.ledBy}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-[#5E7888]" />
            {study.date}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[#5E7888]" />
            {study.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            {study.location}
          </span>
        </div>
      </section>

      {study.googlePhotosLink && (
        <div className="editorial-card flex flex-col items-center justify-between gap-4 bg-paper p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-heading text-base font-bold text-ink">
              Session Photo Album
            </h2>
            <p className="mt-0.5 text-sm text-[#466070]">
              View and download pictures from this session on Google Photos.
            </p>
          </div>
          <TrackedExternalLink
            href={study.googlePhotosLink}
            eventName="open_photo_album"
            label={`Photo Album: ${study.title}`}
            targetId={study.id}
            className="btn-ink inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            <span>Open Album</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </TrackedExternalLink>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          <div className="editorial-card p-6">
            <h2 className="font-heading text-base font-bold text-ink">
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-ink hover:bg-well"
                >
                  <span>{v.reference}</span>
                  <ExternalLink className="h-3 w-3 text-[#5E7888]" />
                </TrackedExternalLink>
              ))}
            </div>
          </div>

          <div className="editorial-card p-6">
            <h2 className="font-heading text-base font-bold text-ink">
              Ice Breaker
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#3C5565]">
              {study.iceBreaker}
            </p>
          </div>
        </div>

        <div className="editorial-card p-6">
          <h2 className="font-heading text-base font-bold text-ink">
            Key Points Discussed
          </h2>
          <ul className="mt-4 space-y-3">
            {study.keyPoints.map((pt, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[#2C4657]"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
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
