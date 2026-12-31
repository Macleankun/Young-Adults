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
import { StudyQuiz } from "@/components/StudyQuiz";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { STUDIES } from "@/data/studies";
import { STUDY_QUIZZES } from "@/data/studyQuizzes";
import { parseBibleVerses } from "@/lib/bible";
import {
  getMergedStudyById,
  getRatingSummary,
  listCommunityPosts,
  listShoeBoxNotes,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

const STUDY_HERO_PHOTOS: Record<string, string> = {
  courtship: "/images/gallery/courtship-1.webp",
  "masks-we-wear": "/images/gallery/masks-we-wear-2.webp",
  "sex-and-romance": "/images/gallery/sex-and-romance-3.webp",
  "gossip-and-profanity": "/images/gallery/courtship-3.webp",
  "drugs-substance-abuse": "/images/gallery/masks-we-wear-3.webp",
  "standing-firm": "/images/gallery/standing-firm-1.webp",
};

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
  const heroPhoto =
    STUDY_HERO_PHOTOS[study.id] || "/images/gallery/courtship-1.webp";

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Magazine Feature Cover */}
      <section className="relative w-full overflow-hidden bg-[#0A0B0E] pb-14 pt-24 text-white sm:pb-20 sm:pt-32">
        <img
          src={heroPhoto}
          alt={study.title}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/75 to-[#0A0B0E]/60"
        />

        <div className="relative z-10 mx-auto max-w-[1180px] space-y-6 px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/studies"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white/75 transition hover:text-[#B8281E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Bible Studies</span>
            </Link>

            <ShareWhatsAppButton
              message={`Check out our LCC Young Adults Bible Study: "${study.title}" (Key Verses: ${study.verses}):`}
              path={`/studies/${study.id}`}
              targetId={study.id}
              trackLabel={`Shared Study: ${study.title}`}
            />
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.18em]">
              <span className="bg-[#B8281E] px-2.5 py-1 text-white">
                {study.topic}
              </span>
              {study.tag && (
                <span className="border border-white/25 px-2.5 py-1 text-white/85">
                  {study.tag}
                </span>
              )}
            </div>

            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.94] tracking-[0.01em] text-white sm:text-7xl">
              {study.title}
            </h1>
            {study.subheading && (
              <p className="max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                {study.subheading}
              </p>
            )}
          </div>

          {/* Crisp Metadata Strip */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-white/15 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-white/75">
            <span className="inline-flex items-center gap-1.5 text-white">
              <User className="h-3.5 w-3.5 text-[#B8281E]" />
              {study.ledBy}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 text-white/50" />
              {study.date}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-white/50" />
              {study.time}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#B8281E]" />
              {study.location}
            </span>
          </div>

          {/* Clickable Scriptures Directly on Dark Stage */}
          <div className="space-y-2.5">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F2A154]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Key Scriptures (Tap to Open Passage)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {parsedVerses.map((v) => (
                <TrackedExternalLink
                  key={v.reference}
                  href={v.url}
                  eventName="open_scripture"
                  label={`Scripture: ${v.reference}`}
                  targetId={study.id}
                  className="inline-flex items-center gap-2 border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-white backdrop-blur-sm transition hover:border-[#B8281E] hover:bg-[#B8281E]"
                >
                  <span>{v.reference}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-75" />
                </TrackedExternalLink>
              ))}
            </div>
          </div>

          {/* Inline Photo Album & EGW Book Links */}
          {(study.googlePhotosLink ||
            (study.relatedBooks && study.relatedBooks.length > 0)) && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {study.googlePhotosLink && (
                <TrackedExternalLink
                  href={study.googlePhotosLink}
                  eventName="open_photo_album"
                  label={`Photo Album: ${study.title}`}
                  targetId={study.id}
                  className="btn-copper inline-flex h-10 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.1em]"
                >
                  <span>Session Photo Album</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </TrackedExternalLink>
              )}
              {study.relatedBooks?.map((book) => (
                <Link
                  key={book.id}
                  href={`/library?book=${book.id}`}
                  className="inline-flex h-10 items-center gap-2 border border-white/25 bg-black/40 px-4 text-xs font-bold uppercase tracking-[0.08em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#F2A154]" />
                  <span>Read {book.label}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Takeaways, Live Ice Breaker, Room Questions & Quotes */}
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

      {/* Interactive 4-Question Bible Study Memory Quiz */}
      {STUDY_QUIZZES[study.id] && (
        <StudyQuiz
          studyId={study.id}
          studyTitle={study.title}
          questions={STUDY_QUIZZES[study.id]}
        />
      )}

      {/* Ratings & Anonymous Shoe Box Q&A */}
      <section className="w-full bg-[#F6F2EB] py-14 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <InteractiveEngagement
            targetType="study"
            targetId={study.id}
            title={study.title}
            showRatings={true}
            initialRating={initialRating}
            initialNotes={initialNotes}
          />
        </div>
      </section>
    </div>
  );
}
