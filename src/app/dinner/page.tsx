import type { Metadata } from "next";
import {
  ArrowRight,
  BookMarked,
  CalendarPlus,
  CheckCircle2,
  Download,
  MapPin,
  MessageCircle,
  Sparkles,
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
    title: "Guest Speech · Pastor Dingani Mfune",
    desc: "We are honoured to welcome Pastor Dingani Mfune as he shares a powerful word to close the year in style.",
    icon: "bookMarked" as const,
    accent: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  },
  {
    title: "Purpose Talk · Samuel Chiwanda",
    desc: "Get ready for a real, powerful, and inspiring Purpose Talk that will challenge you and set you up for the new year.",
    icon: "sparkles" as const,
    accent: "border-purple-500/30 bg-purple-500/10 text-purple-400",
  },
  {
    title: "Food, Music, Awards & Good Vibes",
    desc: "Dress Code: Black Tie at Edge Water Court, Area 47. Enjoy gourmet dinner, live music, awards, and unforgettable fellowship.",
    icon: "check" as const,
    accent: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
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
    <div className="animate-fade-up flex flex-col gap-7 md:gap-9">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
            <Sparkles className="h-6 w-6 text-amber-400 sm:h-7 sm:w-7" />
            <span>{DINNER_META.title}</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {DINNER_META.presenter} presents:{" "}
            <em className="text-amber-200">{DINNER_META.theme}</em>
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

      {/* Gala Hero + Live Countdown + Action CTAs */}
      <section className="rounded-2xl border border-amber-500/45 bg-gradient-to-br from-[#0b0a08] via-[#17130b] to-[#090d16] p-5 shadow-2xl sm:p-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-amber-500 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-950">
                Special Guests Lineup
              </span>
              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                {upcoming ? "Registration & Payments Open" : "Event Archive"}
              </span>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-amber-400">
                {DINNER_META.presenter} Presents
              </p>
              <h2 className="mt-1 text-2xl font-black leading-tight text-white sm:text-4xl">
                End of Year <span className="gradient-amber">Youth Dinner</span>
              </h2>
              <p className="mt-1 text-base italic text-amber-200">
                &ldquo;{DINNER_META.theme}&rdquo;
              </p>
            </div>

            <p className="text-sm leading-relaxed text-slate-200">
              We are honoured to welcome our Special Guests for the night:{" "}
              <strong className="text-amber-400">PASTOR DINGANI MFUNE</strong> (
              <em>Guest Speech</em>) and{" "}
              <strong className="text-amber-400">SAMUEL CHIWANDA</strong> (
              <em>Purpose Talk</em>). Join us for a powerful word, inspiring
              talks, Food, Music, Awards, and good vibes to close the year in
              style.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-amber-500/25 bg-slate-950/80 p-3">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  Date
                </div>
                <div className="mt-0.5 text-sm font-extrabold text-white">
                  {DINNER_META.dateDisplay}
                </div>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-slate-950/80 p-3">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  Time
                </div>
                <div className="mt-0.5 text-sm font-extrabold text-white">
                  {DINNER_META.timeDisplay}
                </div>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-slate-950/80 p-3">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  Venue
                </div>
                <div className="mt-0.5 text-sm font-extrabold text-white">
                  {DINNER_META.venue}
                </div>
              </div>
              <div className="rounded-xl border border-amber-500/25 bg-slate-950/80 p-3">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  Dress Code &amp; Ticket
                </div>
                <div className="mt-0.5 text-sm font-extrabold text-white">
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
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                <Sparkles className="h-4 w-4" />
                <span>Register on Google Form</span>
                <ArrowRight className="h-4 w-4" />
              </TrackedExternalLink>

              <WhatsAppTriggerButton
                mode="dinner"
                subject={`${DINNER_META.title} (${DINNER_META.dateDisplay} - ${DINNER_META.fee})`}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  WhatsApp RSVP ({CONTACTS.dinnerRsvp.name.split(" ")[0]})
                </span>
              </WhatsAppTriggerButton>
            </div>
          </div>

          {/* Right column: Countdown + Directions + Save the Date */}
          <div className="flex flex-col gap-4 rounded-2xl border border-amber-500/30 bg-slate-950/75 p-5">
            <DinnerCountdown />

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs leading-relaxed text-slate-200">
              <strong className="text-emerald-300">
                Direct RSVP &amp; Payments:
              </strong>{" "}
              {DINNER_PAYMENT.accountName} ·{" "}
              <TrackedExternalLink
                href={`tel:${DINNER_PAYMENT.rsvpPhoneHref}`}
                eventName="call_rsvp_phone"
                targetId="dinner-hero-call"
                label={`Called Dinner RSVP (${DINNER_PAYMENT.accountName})`}
                className="font-extrabold text-amber-300 hover:underline"
              >
                {DINNER_PAYMENT.rsvpPhoneDisplay}
              </TrackedExternalLink>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Directions &amp; Save the Date
              </div>
              <TrackedExternalLink
                href={VENUES.dinner.mapsUrl}
                eventName="open_directions"
                targetId="edge-water-court"
                label="Google Maps: Edge Water Court, Area 47"
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-extrabold text-amber-300 transition hover:bg-amber-500/20"
              >
                <MapPin className="h-4 w-4" />
                <span>Get Directions · {VENUES.dinner.name}</span>
              </TrackedExternalLink>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <TrackedExternalLink
                  href={googleCalUrl}
                  eventName="add_to_calendar"
                  targetId="google-calendar"
                  label="Added Dinner to Google Calendar"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100 transition hover:border-amber-500/40 hover:text-amber-300"
                >
                  <CalendarPlus className="h-4 w-4 text-amber-400" />
                  <span>Google Calendar</span>
                </TrackedExternalLink>
                <TrackedExternalLink
                  href="/api/calendar/dinner"
                  eventName="add_to_calendar"
                  targetId="ics-download"
                  label="Downloaded Dinner .ics Calendar File"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100 transition hover:border-amber-500/40 hover:text-amber-300"
                >
                  <Download className="h-4 w-4 text-amber-400" />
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

      {/* Official Posters */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-400">
            Official Event &amp; Special Guest Posters
          </h2>
          <span className="text-xs text-slate-400">
            Tap any poster to open full-size
          </span>
        </div>
        <PosterGallery logoSrc={assets.logo} posterSrcs={assets.posters} />
      </section>

      {/* What to Expect */}
      <section className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>What to Expect on the Night</span>
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <article
              key={item.title}
              className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.accent}`}
              >
                {item.icon === "bookMarked" ? (
                  <BookMarked className="h-5 w-5" />
                ) : item.icon === "sparkles" ? (
                  <Sparkles className="h-5 w-5" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" />
                )}
              </div>
              <h3 className="text-base font-extrabold text-white">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Evening Program & Frequently Asked Questions */}
      <DinnerFaq />

      {/* Real Shoe Box Q&A (Ratings automatically unlock after the event concludes!) */}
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
