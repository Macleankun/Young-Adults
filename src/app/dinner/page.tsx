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
    <div className="animate-fade-up flex flex-col gap-12 md:gap-14">
      {/* Page Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <p className="text-sm font-semibold text-copper">
            {DINNER_META.presenter}
          </p>
          <h1 className="font-heading mt-1 text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.65rem]">
            {DINNER_META.title}
          </h1>
          <p className="mt-1 text-sm text-[#466070]">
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

      {/* Gala Overview: Clean Surface Grouping (No Nested Box-Inside-Box Borders) */}
      <section className="editorial-card p-6 sm:p-9">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-heading text-2xl font-semibold leading-tight text-ink sm:text-3xl">
                Celebrating Treasured Moments
              </h2>
              <p className="mt-2.5 max-w-[58ch] text-sm leading-relaxed text-[#3C5565] sm:text-[15.5px]">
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

            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5">
              <div>
                <dt className="text-xs font-medium text-[#546E7E]">Date</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.dateDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#546E7E]">Time</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.timeDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#546E7E]">Venue</dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.venue}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#546E7E]">
                  Dress Code &amp; Ticket
                </dt>
                <dd className="mt-0.5 text-sm font-bold text-ink">
                  {DINNER_META.dressCode}, {DINNER_META.fee}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <TrackedExternalLink
                href={SITE_CONFIG.dinnerFormUrl}
                eventName="dinner_google_form"
                targetId="dinner-hero"
                label="Dinner Google Form (Dinner Page)"
                className="btn-copper inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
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

          {/* Right column: Soft Paper Panel (No Heavy Border Stack) */}
          <div className="flex flex-col gap-5 rounded-xl bg-paper p-5">
            <DinnerCountdown />

            <div className="border-t border-hairline pt-4 text-xs leading-relaxed text-[#3C5565]">
              <strong className="font-semibold text-ink">
                RSVP &amp; Payments:
              </strong>{" "}
              {DINNER_PAYMENT.accountName} (
              <TrackedExternalLink
                href={`tel:${DINNER_PAYMENT.rsvpPhoneHref}`}
                eventName="call_rsvp_phone"
                targetId="dinner-hero-call"
                label={`Called Dinner RSVP (${DINNER_PAYMENT.accountName})`}
                className="font-semibold tabular-nums text-copper hover:underline"
              >
                {DINNER_PAYMENT.rsvpPhoneDisplay}
              </TrackedExternalLink>
              )
            </div>

            <div className="flex flex-col gap-2">
              <TrackedExternalLink
                href={VENUES.dinner.mapsUrl}
                eventName="open_directions"
                targetId="edge-water-court"
                label="Google Maps: Edge Water Court, Area 47"
                className="btn-outline inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
              >
                <MapPin className="h-4 w-4 text-copper" />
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
                  <CalendarPlus className="h-3.5 w-3.5 text-copper" />
                  <span>Google Calendar</span>
                </TrackedExternalLink>
                <TrackedExternalLink
                  href="/api/calendar/dinner"
                  eventName="add_to_calendar"
                  targetId="ics-download"
                  label="Downloaded Dinner .ics Calendar File"
                  className="btn-outline inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5 text-copper" />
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
        <div className="border-b border-hairline pb-4">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink">
            Event &amp; Guest Posters
          </h2>
          <p className="mt-1 text-sm text-[#466070]">
            Select any poster to expand full size.
          </p>
        </div>
        <PosterGallery logoSrc={assets.logo} posterSrcs={assets.posters} />
      </section>

      {/* What to Expect: Swiss Left/Right Editorial Split */}
      <section className="grid grid-cols-1 gap-8 border-t border-hairline pt-10 lg:grid-cols-[0.34fr_0.66fr]">
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink">
            What to Expect on the Night
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#466070]">
            An evening of good food, music, awards, and honest conversation to
            close out the year.
          </p>
        </div>
        <div className="divide-y divide-hairline">
          {HIGHLIGHTS.map((item, idx) => (
            <article
              key={item.title}
              className={`flex flex-col gap-1.5 ${
                idx === 0 ? "pb-5" : "py-5"
              }`}
            >
              <span className="text-xs font-semibold text-copper">
                {item.label}
              </span>
              <h3 className="font-heading text-xl font-semibold text-ink">
                {item.title}
              </h3>
              <p className="max-w-[58ch] text-sm leading-relaxed text-[#466070]">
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
