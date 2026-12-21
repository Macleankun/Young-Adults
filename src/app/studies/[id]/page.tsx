import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  User,
} from "lucide-react";
import { InteractiveEngagement } from "@/components/InteractiveEngagement";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { StudyInteractivePanel } from "@/components/StudyInteractivePanel";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { STUDIES } from "@/data/studies";
import { parseBibleVerses } from "@/lib/bible";
import {
  getMergedStudyById,
  getRatingSummary,
  listCommunityPosts,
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

  const [initialRating, initialNotes, icebreakerPosts] = await Promise.all([
    getRatingSummary("study", study.id),
    listShoeBoxNotes("study", study.id),
    listCommunityPosts({ kind: "study-icebreaker", contextId: study.id }),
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

      {/* Hero Card */}
      <section className="editorial-card p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-[#FBF0EA] px-3 py-1 text-copper">
            {study.topic}
          </span>
          {study.tag && (
            <span className="rounded-full bg-paper px-3 py-1 text-[#466070]">
              {study.tag}
            </span>
          )}
          {study.isPopular && (
            <span className="rounded-full bg-spruce/10 px-3 py-1 text-ink">
              Popular Session
            </span>
          )}
        </div>

        <h1 className="font-heading mt-3 text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.6rem]">
          {study.title}
        </h1>
        {study.subheading && (
          <p className="mt-2 text-base text-[#3C5565] sm:text-lg">
            {study.subheading}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-hairline pt-4 text-sm text-[#466070]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <User className="h-4 w-4 text-copper" />
            Led by {study.ledBy}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-4 w-4 text-[#5E7888]" />
            {study.date}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="h-4 w-4 text-[#5E7888]" />
            {study.time}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-copper" />
            {study.location}
          </span>
        </div>

        {/* Prominent Clickable Scriptures Strip */}
        <div className="mt-6 border-t border-hairline pt-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#546E7E]">
            <BookOpen className="h-3.5 w-3.5 text-copper" />
            <span>Key Scriptures (Tap to Open Passage)</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {parsedVerses.map((v) => (
              <TrackedExternalLink
                key={v.reference}
                href={v.url}
                eventName="open_scripture"
                label={`Scripture: ${v.reference}`}
                targetId={study.id}
                className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-paper px-4 py-2 text-sm font-semibold text-ink transition hover:border-copper hover:bg-[#FBF0EA] hover:text-copper"
              >
                <span>{v.reference}</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-70" />
              </TrackedExternalLink>
            ))}
          </div>
        </div>
      </section>

      {study.googlePhotosLink && (
        <div className="editorial-card flex flex-col items-center justify-between gap-4 bg-white p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-heading text-lg font-semibold text-ink">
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
            className="btn-ink inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold"
          >
            <span>Open Album</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </TrackedExternalLink>
        </div>
      )}

      {study.relatedBooks && study.relatedBooks.length > 0 && (
        <div className="editorial-card flex flex-col gap-3 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-copper">
              Mentioned During This Session
            </p>
            <h2 className="font-heading mt-0.5 text-lg font-semibold text-ink">
              Read in Our Ellen G. White Library
            </h2>
            <p className="mt-0.5 text-sm text-[#466070]">
              Open the exact Spirit of Prophecy book referenced in this Bible
              study right inside the site.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {study.relatedBooks.map((book) => (
              <Link
                key={book.id}
                href={`/library?book=${book.id}`}
                className="btn-outline inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <BookOpen className="h-3.5 w-3.5 text-copper" />
                <span>{book.label}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Takeaways & Live Ice Breaker */}
      <StudyInteractivePanel
        studyId={study.id}
        studyTitle={study.title}
        iceBreaker={study.iceBreaker}
        extraIceBreakers={study.extraIceBreakers}
        keyPoints={study.keyPoints}
        discussionQuestions={study.discussionQuestions}
        memorableQuotes={study.memorableQuotes}
        initialIcebreakerPosts={icebreakerPosts}
      />

      {/* Ratings & Anonymous Shoe Box Q&A */}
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
