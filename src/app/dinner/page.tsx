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
  title: "End of Year Youth Dinner (Dec 19, 2026)",
  description:
    "Celebrating Treasured Moments — Sat, 19th Dec 2026 at Edge Water Court, Area 47. Guest Speech by Pastor Dingani Mfune & Purpose Talk by Samuel Chiwanda. Black Tie · K40,000.",
  openGraph: {
    title: "End of Year Youth Dinner · Sat, 19th Dec 2026",
    description:
      'Lilongwe Central Church Senior Youth presents "Celebrating Treasured Moments" — Edge Water Court, Area 47 · 6:00 PM – 11:00 PM · Black Tie · K40,000.',
  },
};

const HIGHLIGHTS = [
  {
    num: "01",
    label: "Guest Speech",
    title: "Pastor Dingani Mfune",
    desc: "We are honoured to welcome Pastor Dingani Mfune as he shares a powerful word to close the year in style.",
  },
  {
    num: "02",
    label: "Purpose Talk",
    title: "Samuel Chiwanda",
    desc: "Get ready for a real, powerful, and inspiring Purpose Talk that will challenge you and set you up for the new year.",
  },
  {
    num: "03",
    label: "Evening Experience",
    title: "Food, Music, Awards & Fellowship",
    desc: "Dress Code: Black Tie at Edge Water Court, Area 47. Enjoy gourmet dinner, live music, awards, and unforgettable fellowship.",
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
            {DINNER_META.presenter}
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
            {DINNER_META.title}
          </h1>
          <p className="mt-1 text-sm text-[#5A5D66]">
            Theme:{" "}
            <span className="font-serif text-base italic text-[#7A1624]">
              &ldquo;{DINNER_META.theme}&rdquo;
            </span>
          </p>
        </div>

        <ShareWhatsAppButton
          message={`You're invited to the ${DINNER_META.title} ("${DINNER_META.theme}") — ${DINNER_META.dateLong} at ${DINNER_META.venue} (6:00 PM – 11:00 PM · Black Tie · ${DINNER_META.fee}). Register & view details:`}
          path="/dinner"
          targetId="dinner-header-share"
          trackLabel="Shared Year-End Dinner (Dinner Page)"
          buttonLabel="Invite Friends on WhatsApp"
        />
      </header>

      {/* Gala Hero Stage — Intentional Obsidian Formal Card */}
      <section className="rounded-2xl bg-obsidian p-6 text-white shadow-xl sm:rounded-3xl sm:p-9">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.14em]">
              <span className="text-gold-light">Special Guests Lineup</span>
              <span className="text-white/25">·</span>
              <span className="text-emerald-400">
                {upcoming ? "Registration & Payments Open" : "Event Archive"}
              </span>
            </div>

            <div>
              <h2 className="text-3xl font-extrabold leading-[1.05] tracking-[-0.035em] text-white sm:text-4xl">
                End of Year{" "}
                <span className="font-serif font-normal italic text-gold-light">
                  Youth Dinner
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-[15px]">
                We are honoured to welcome our Special Guests for the night:{" "}
                <strong className="font-semibold text-white">
                  Pastor Dingani Mfune
                </strong>{" "}
                (<em>Guest Speech</em>) and{" "}
                <strong className="font-semibold text-white">
                  Samuel Chiwanda
                </strong>{" "}
                (<em>Purpose Talk</em>). Join us for a powerful word, inspiring
                talks, dinner, live music, and awards to close the year in style.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                  Date
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {DINNER_META.dateDisplay}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                  Time
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {DINNER_META.timeDisplay}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                  Venue
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {DINNER_META.venue}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                  Dress Code &amp; Ticket
                </div>
                <div className="mt-1 text-sm font-bold text-white">
                  {DINNER_META.dressCode} · {DINNER_META.fee}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
              <TrackedExternalLink
                href={SITE_CONFIG.dinnerFormUrl}
                eventName="dinner_google_form"
                targetId="dinner-hero"
                label="Dinner Google Form (Dinner Page)"
                className="btn-gold inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold"
              >
                <span>Register on Google Form</span>
                <ArrowRight className="h-4 w-4" />
              </TrackedExternalLink>

              <WhatsAppTriggerButton
                mode="dinner"
                subject={`${DINNER_META.title} (${DINNER_META.dateDisplay} - ${DINNER_META.fee})`}
                className="btn-wa inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  WhatsApp RSVP ({CONTACTS.dinnerRsvp.name.split(" ")[0]})
                </span>
              </WhatsAppTriggerButton>
            </div>
          </div>

          {/* Right column: Countdown + Directions + Save the Date */}
          <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#14151A] p-5">
            <DinnerCountdown />

            <div className="rounded-xl border border-white/10 bg-black/35 p-3.5 text-xs leading-relaxed text-neutral-300">
              <strong className="font-semibold text-white">
                Direct RSVP &amp; Payments:
              </strong>{" "}
              {DINNER_PAYMENT.accountName} ·{" "}
              <TrackedExternalLink
                href={`tel:${DINNER_PAYMENT.rsvpPhoneHref}`}
                eventName="call_rsvp_phone"
                targetId="dinner-hero-call"
                label={`Called Dinner RSVP (${DINNER_PAYMENT.accountName})`}
                className="font-mono font-semibold text-gold-light hover:underline"
              >
                {DINNER_PAYMENT.rsvpPhoneDisplay}
              </TrackedExternalLink>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                Directions &amp; Save the Date
              </div>
              <TrackedExternalLink
                href={VENUES.dinner.mapsUrl}
                eventName="open_directions"
                targetId="edge-water-court"
                label="Google Maps: Edge Water Court, Area 47"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:border-gold-light hover:text-gold-light"
              >
                <MapPin className="h-4 w-4 text-gold-light" />
                <span>Get Directions · {VENUES.dinner.name}</span>
              </TrackedExternalLink>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <TrackedExternalLink
                  href={googleCalUrl}
                  eventName="add_to_calendar"
                  targetId="google-calendar"
                  label="Added Dinner to Google Calendar"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-2 text-xs font-medium text-neutral-200 transition hover:border-white/35 hover:text-white"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-gold-light" />
                  <span>Google Calendar</span>
                </TrackedExternalLink>
                <TrackedExternalLink
                  href="/api/calendar/dinner"
                  eventName="add_to_calendar"
                  targetId="ics-download"
                  label="Downloaded Dinner .ics Calendar File"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-2 text-xs font-medium text-neutral-200 transition hover:border-white/35 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5 text-gold-light" />
                  <span>Apple / .ics File</span>
                </TrackedExternalLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Directly Visible Payment & RSVP Details */}
      <PaymentDetailsCard />

      {/* Submit Proof of Payment (feeds directly into Gift's Admin Ticket Checklist) */}
      <PaymentProofForm />

      {/* Official Posters in Obsidian Showcase */}
      <section className="rounded-2xl bg-obsidian p-6 text-white sm:rounded-3xl sm:p-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-light">
              Event Artwork
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-[-0.025em] text-white">
              Official Event &amp; Special Guest Posters
            </h2>
          </div>
          <span className="text-xs text-neutral-400">
            Tap any poster to expand full-size
          </span>
        </div>
        <PosterGallery logoSrc={assets.logo} posterSrcs={assets.posters} />
      </section>

      {/* What to Expect */}
      <section className="flex flex-col gap-5">
        <div className="border-b border-hairline pb-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
            Highlights
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink">
            What to Expect on the Night
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <article key={item.title} className="editorial-card flex flex-col gap-3 p-6">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono font-semibold text-[#8A8E96]">
                  {item.num}
                </span>
                <span className="font-semibold uppercase tracking-[0.12em] text-gold">
                  {item.label}
                </span>
              </div>
              <h3 className="text-lg font-bold tracking-[-0.02em] text-ink">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#5A5D66]">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Evening Program & Frequently Asked Questions */}
      <DinnerFaq />

      {/* Real Shoe Box Q&A */}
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
