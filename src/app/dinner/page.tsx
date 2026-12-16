import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarPlus,
  Download,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { DinnerCountdown } from "@/components/DinnerCountdown";
import { DinnerFaq } from "@/components/DinnerFaq";
import { InteractiveEngagement } from "@/components/InteractiveEngagement";
import { PaymentDetailsCard } from "@/components/PaymentDetailsCard";
import { PaymentProofForm } from "@/components/PaymentProofForm";
import { PosterGallery } from "@/components/PosterGallery";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import {
  TrackedExternalLink,
  WhatsAppTriggerButton,
} from "@/components/TrackedLink";
import { isEventUpcoming } from "@/data/events";
import {
  CONTACTS,
  DINNER_META,
  DINNER_PAYMENT,
  SITE_CONFIG,
  VENUES,
} from "@/data/site";
import { getResolvedAssets } from "@/lib/assets";
import { buildDinnerGoogleCalendarUrl } from "@/lib/calendar";
import {
  getAllEvents,
  getRatingSummary,
  listShoeBoxNotes,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "End of Year Youth Dinner (19 Dec 2026)",
  description:
    "Celebrating Treasured Moments on Sat, 19 Dec 2026 at Edge Water Court, Area 47. Guest Speech by Pastor Dingani Mfune and Purpose Talk by Samuel Chiwanda. Black Tie, K40,000.",
  openGraph: {
    title: "End of Year Youth Dinner, Sat 19 Dec 2026",
    description:
      'Lilongwe Central Church Senior Youth presents "Celebrating Treasured Moments" at Edge Water Court, Area 47 (6:00 PM to 11:00 PM, Black Tie, K40,000).',
  },
};

const HIGHLIGHTS = [
  {
    label: "Guest Speech",
    title: "Pastor Dingani Mfune",
    desc: "We are glad to welcome Pastor Dingani Mfune as he shares a closing message for the year.",
  },
  {
    label: "Purpose Talk",
    title: "Samuel Chiwanda",
    desc: "A practical, honest Purpose Talk to challenge you and help set your direction for 2027.",
  },
  {
    label: "Dinner & Fellowship",
    title: "Food, Music & Youth Awards",
    desc: "Black Tie evening at Edge Water Court, Area 47 with dinner, live music, awards, and fellowship.",
  },
];

export default async function DinnerPage() {
  const assets = getResolvedAssets();
  const events = await getAllEvents();
  const dinnerEvent = events.find((e) => e.isDinner) || events[0];
  const upcoming = isEventUpcoming(dinnerEvent);
  const googleCalUrl = buildDinnerGoogleCalendarUrl();

  const [initialRating, initialNotes] = await Promise.all([
    getRatingSummary("event", DINNER_META.id),
    listShoeBoxNotes("event", DINNER_META.id),
  ]);

  return (
    <div className="animate-fade-up flex flex-col gap-10 md:gap-12">
      {/* Page Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-sm font-semibold text-crimson">
            {DINNER_META.presenter}
          </p>
          <h1 className="font-heading mt-1 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
            {DINNER_META.title}
          </h1>
          <p className="mt-1 text-sm text-[#575B64]">
            Theme: &ldquo;{DINNER_META.theme}&rdquo;
          </p>
        </div>

        <ShareWhatsAppButton
          message={`You're invited to the ${DINNER_META.title} ("${DINNER_META.theme}") on ${DINNER_META.dateLong} at ${DINNER_META.venue} (6:00 PM to 11:00 PM, Black Tie, ${DINNER_META.fee}). Register and view details:`}
          path="/dinner"
          targetId="dinner-header-share"
          trackLabel="Shared Year-End Dinner (Dinner Page)"
          buttonLabel="Invite Friends on WhatsApp"
        />
      </header>

      {/* Gala Overview Card */}
      <section className="editorial-card p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-well px-3 py-1 text-ink">
                Special Guests Lineup
              </span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800">
                {upcoming ? "Registration Open" : "Event Archive"}
              </span>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold leading-tight tracking-[-0.025em] text-ink sm:text-3xl">
                Celebrating Treasured Moments
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4E525C] sm:text-[15px]">
                Join us with our special guests{" "}
                <strong className="font-semibold text-ink">
                  Pastor Dingani Mfune
                </strong>{" "}
                (Guest Speech) and{" "}
                <strong className="font-semibold text-ink">
                  Samuel Chiwanda
                </strong>{" "}
                (Purpose Talk) for dinner, live music, youth awards, and a great
                evening closing out the year together.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-hairline bg-paper p-3.5">
                <div className="text-xs font-medium text-[#6B707A]">Date</div>
                <div className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.dateDisplay}
                </div>
              </div>
              <div className="rounded-lg border border-hairline bg-paper p-3.5">
                <div className="text-xs font-medium text-[#6B707A]">Time</div>
                <div className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.timeDisplay}
                </div>
              </div>
              <div className="rounded-lg border border-hairline bg-paper p-3.5">
                <div className="text-xs font-medium text-[#6B707A]">Venue</div>
                <div className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.venue}
                </div>
              </div>
              <div className="rounded-lg border border-hairline bg-paper p-3.5">
                <div className="text-xs font-medium text-[#6B707A]">
                  Dress Code &amp; Ticket
                </div>
                <div className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.dressCode}, {DINNER_META.fee}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
              <TrackedExternalLink
                href={SITE_CONFIG.dinnerFormUrl}
                eventName="dinner_google_form"
                targetId="dinner-hero"
                label="Dinner Google Form (Dinner Page)"
                className="btn-ink inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                <span>Register on Google Form</span>
                <ArrowRight className="h-4 w-4" />
              </TrackedExternalLink>

              <WhatsAppTriggerButton
                mode="dinner"
                subject={`${DINNER_META.title} (${DINNER_META.dateDisplay}, ${DINNER_META.fee})`}
                className="btn-wa inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  WhatsApp RSVP ({CONTACTS.dinnerRsvp.name.split(" ")[0]})
                </span>
              </WhatsAppTriggerButton>
            </div>
          </div>

          {/* Right column: Countdown + Directions + Save the Date */}
          <div className="flex flex-col gap-4 rounded-xl border border-hairline bg-paper p-5">
            <DinnerCountdown />

            <div className="rounded-lg border border-hairline bg-white p-3.5 text-xs leading-relaxed text-[#4E525C]">
              <strong className="font-semibold text-ink">
                RSVP &amp; Payments:
              </strong>{" "}
              {DINNER_PAYMENT.accountName} (
              <TrackedExternalLink
                href={`tel:${DINNER_PAYMENT.rsvpPhoneHref}`}
                eventName="call_rsvp_phone"
                targetId="dinner-hero-call"
                label={`Called Dinner RSVP (${DINNER_PAYMENT.accountName})`}
                className="font-semibold tabular-nums text-crimson hover:underline"
              >
                {DINNER_PAYMENT.rsvpPhoneDisplay}
              </TrackedExternalLink>
              )
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-xs font-semibold text-[#575B64]">
                Directions &amp; Calendar
              </div>
              <TrackedExternalLink
                href={VENUES.dinner.mapsUrl}
                eventName="open_directions"
                targetId="edge-water-court"
                label="Google Maps: Edge Water Court, Area 47"
                className="btn-outline inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <MapPin className="h-4 w-4 text-gold" />
                <span>Directions to {VENUES.dinner.name}</span>
              </TrackedExternalLink>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <TrackedExternalLink
                  href={googleCalUrl}
                  eventName="add_to_calendar"
                  targetId="google-calendar"
                  label="Added Dinner to Google Calendar"
                  className="btn-outline inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-gold" />
                  <span>Google Calendar</span>
                </TrackedExternalLink>
                <TrackedExternalLink
                  href="/api/calendar/dinner"
                  eventName="add_to_calendar"
                  targetId="ics-download"
                  label="Downloaded Dinner .ics Calendar File"
                  className="btn-outline inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5 text-gold" />
                  <span>Apple / .ics File</span>
                </TrackedExternalLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Directly Visible Payment & RSVP Details */}
      <PaymentDetailsCard />

      {/* Submit Proof of Payment */}
      <PaymentProofForm />

      {/* Official Posters */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-ink">
              Event &amp; Guest Posters
            </h2>
            <p className="mt-1 text-sm text-[#575B64]">
              Tap any poster to expand full size.
            </p>
          </div>
        </div>
        <PosterGallery logoSrc={assets.logo} posterSrcs={assets.posters} />
      </section>

      {/* What to Expect: Open Editorial Columns */}
      <section className="flex flex-col gap-6">
        <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-ink">
          What to Expect on the Night
        </h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <article
              key={item.title}
              className="flex flex-col gap-2 border-t-2 border-ink/15 pt-5"
            >
              <span className="text-xs font-semibold text-gold">
                {item.label}
              </span>
              <h3 className="font-heading text-lg font-bold text-ink">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#575B64]">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Evening Program & FAQ */}
      <DinnerFaq />

      {/* Shoe Box Q&A */}
      <InteractiveEngagement
        targetType="event"
        targetId={DINNER_META.id}
        title={DINNER_META.title}
        showRatings={!upcoming}
        initialRating={initialRating}
        initialNotes={initialNotes}
      />
    </div>
  );
}
