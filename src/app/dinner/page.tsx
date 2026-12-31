import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Heart, Sparkles } from "lucide-react";
import { InteractiveEngagement } from "@/components/InteractiveEngagement";
import { DINNER_META } from "@/data/site";
import { getRatingSummary, listShoeBoxNotes } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "End of Year Youth Dinner (Concluded)",
  description:
    "Our 2026 End of Year Youth Dinner has concluded. Thank you to everyone who attended and celebrated with Lilongwe Central SDA Young Adults.",
};

export default async function DinnerPage() {
  const [initialRating, initialNotes] = await Promise.all([
    getRatingSummary("event", DINNER_META.id),
    listShoeBoxNotes("event", DINNER_META.id),
  ]);

  return (
    <div className="flex w-full flex-col">
      {/* Black-Tie Dark Gala Recap Hero */}
      <section className="relative w-full overflow-hidden bg-[#0A0B0E] pb-16 pt-28 text-white sm:pb-24 sm:pt-36">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(184,40,30,0.2),transparent_45%),radial-gradient(circle_at_20%_80%,rgba(16,185,129,0.12),transparent_45%)]"
        />

        <div className="relative z-10 mx-auto max-w-[1180px] space-y-6 px-5 sm:px-8">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white/65 transition hover:text-[#B8281E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Events</span>
          </Link>

          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 bg-emerald-600/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300 ring-1 ring-emerald-500/35">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Concluded · {DINNER_META.dateDisplay}</span>
            </span>

            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] text-white sm:text-7xl">
              Thank You for Celebrating With Us
            </h1>

            <p className="max-w-[62ch] font-serif text-lg leading-relaxed text-white/80">
              Our 2026{" "}
              <strong className="font-semibold text-white">
                {DINNER_META.title}
              </strong>{" "}
              (&ldquo;{DINNER_META.theme}&rdquo;) at {DINNER_META.venue} has
              officially concluded. We are deeply grateful to everyone who came
              out, to our speakers{" "}
              <strong className="font-semibold text-white">
                Pastor Dingani Mfune
              </strong>{" "}
              and{" "}
              <strong className="font-semibold text-white">
                Samuel Chiwanda
              </strong>
              , and to everyone who helped make the night memorable.
            </p>
          </div>

          <div className="border border-dashed border-white/25 bg-white/[0.04] p-6">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F2A154]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Official Thank You Poster &amp; Photo Recap Coming Soon</span>
            </p>
            <p className="mt-1.5 text-sm text-white/70">
              Our official Thank You poster and event highlights will appear
              right here shortly. In the meantime, leave your rating or favorite
              memory from the evening below.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/sabbath-school"
              className="btn-copper inline-flex h-11 items-center px-6 text-xs font-bold uppercase tracking-[0.12em]"
            >
              This Week&apos;s Sabbath School
            </Link>
            <Link
              href="/events"
              className="inline-flex h-11 items-center gap-2 border border-white/25 px-5 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
            >
              <Heart className="h-3.5 w-3.5 text-[#B8281E]" />
              <span>Past Events</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Post-Event Ratings & Memories Shoe Box */}
      <section className="w-full bg-[#F6F2EB] py-14 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <InteractiveEngagement
            targetType="event"
            targetId={DINNER_META.id}
            title={`${DINNER_META.title} (Memories & Feedback)`}
            showRatings={true}
            initialRating={initialRating}
            initialNotes={initialNotes}
          />
        </div>
      </section>
    </div>
  );
}
