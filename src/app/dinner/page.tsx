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
    <div className="animate-fade-up flex flex-col gap-10">
      <Link
        href="/events"
        className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#466070] transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Events</span>
      </Link>

      <header className="editorial-card border-l-4 border-emerald-700 p-6 sm:p-10">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Event Concluded · {DINNER_META.dateDisplay}</span>
          </span>

          <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.6rem]">
            Thank You for Celebrating With Us
          </h1>

          <p className="max-w-[60ch] text-[15.5px] leading-relaxed text-[#3C5565]">
            Our 2026{" "}
            <strong className="font-semibold text-ink">
              {DINNER_META.title}
            </strong>{" "}
            (&ldquo;{DINNER_META.theme}&rdquo;) at {DINNER_META.venue} has
            officially concluded. We are deeply grateful to everyone who came
            out, to our speakers{" "}
            <strong className="font-semibold text-ink">
              Pastor Dingani Mfune
            </strong>{" "}
            and{" "}
            <strong className="font-semibold text-ink">Samuel Chiwanda</strong>,
            and to everyone who helped make the night unforgettable.
          </p>

          <div className="rounded-xl border border-dashed border-hairline bg-paper/75 p-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-copper">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Official Thank You Poster &amp; Photo Recap Coming Soon</span>
            </p>
            <p className="mt-1 text-sm text-[#466070]">
              Our official Thank You poster and event highlights will be posted
              right here shortly. In the meantime, leave your rating or favorite
              memory from the evening below!
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/sabbath-school"
              className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <span>Join This Week&apos;s Sabbath School</span>
            </Link>
            <Link
              href="/events"
              className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <Heart className="h-3.5 w-3.5 text-copper" />
              <span>Browse Past Events</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Post-Event Ratings & Memories Shoe Box */}
      <InteractiveEngagement
        targetType="event"
        targetId={DINNER_META.id}
        title={`${DINNER_META.title} (Memories & Feedback)`}
        showRatings={true}
        initialRating={initialRating}
        initialNotes={initialNotes}
      />
    </div>
  );
}
