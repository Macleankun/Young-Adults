import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { AyEmblem } from "@/components/AyEmblem";
import { PosterGallery } from "@/components/PosterGallery";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { isEventUpcoming } from "@/data/events";
import { DINNER_META, SITE_CONFIG } from "@/data/site";
import { getResolvedAssets } from "@/lib/assets";
import { getAllEvents, getAllStudies, getAllUpdates } from "@/lib/storage";

export const dynamic = "force-dynamic";

const TONE_BADGE = {
  amber: "bg-amber-500 text-slate-950",
  emerald: "border border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  blue: "border border-blue-500/35 bg-blue-500/15 text-blue-400",
};

export default async function HomePage() {
  const assets = getResolvedAssets();
  const [updates, events, studies] = await Promise.all([
    getAllUpdates(),
    getAllEvents(),
    getAllStudies(),
  ]);

  const featuredEvents = events.slice(0, 2);
  const featuredStudies = studies.slice(0, 4);

  return (
    <div className="animate-fade-up flex flex-col gap-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 px-5 py-10 text-center shadow-2xl sm:px-8 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(245,158,11,0.16),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.12),transparent_55%),linear-gradient(180deg,rgba(15,23,42,0.45),rgba(2,6,23,0.94))]"
        />
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-4">
          <div className="flex h-[4.6rem] w-[4.6rem] items-center justify-center overflow-hidden rounded-2xl border border-amber-500/50 bg-black p-1.5 shadow-xl">
            <AyEmblem logoSrc={assets.logo} />
          </div>

          <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
            Welcome to our Community
          </span>

          <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
            Grow in Faith.
            <br />
            <span className="gradient-amber">Connect in Purpose.</span>
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Join a vibrant community of young adults at{" "}
            {SITE_CONFIG.shortChurchName} dedicated to studying the Word,
            sharing life together, and growing deeper in faith.
          </p>

          <div className="flex w-full max-w-2xl flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:justify-center">
            <Link
              href="/dinner"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              Year-End Youth Dinner
            </Link>
            <Link
              href="/studies"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-slate-700"
            >
              Explore Bible Studies
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
            <Link
              href="/join"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-emerald-950/40 transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              Join WhatsApp
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Dinner Posters */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-white sm:text-2xl">
              <Sparkles className="h-5 w-5 text-amber-400" />
              End of Year Dinner &amp; Special Guests
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Tap any poster to open a full-size close-up ·{" "}
              {DINNER_META.dateDisplay} · {DINNER_META.venue}
            </p>
          </div>
          <Link
            href="/dinner"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 hover:text-amber-300"
          >
            Full Dinner Info &amp; Payments
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <PosterGallery logoSrc={assets.logo} posterSrcs={assets.posters} />

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <TrackedExternalLink
            href={SITE_CONFIG.dinnerFormUrl}
            eventName="dinner_google_form"
            label="Dinner Google Form (Home Page)"
            targetId="home-dinner-cta"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-400"
          >
            <Sparkles className="h-4 w-4" />
            Register on Google Form
            <ArrowRight className="h-4 w-4" />
          </TrackedExternalLink>
          <Link
            href="/dinner#payments"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-500"
          >
            View Payment &amp; RSVP Details
          </Link>
          <ShareWhatsAppButton
            message={`You're invited to the ${DINNER_META.title} ("${DINNER_META.theme}") on ${DINNER_META.dateLong} at ${DINNER_META.venue} · Black Tie · ${DINNER_META.fee}. Register & view details here:`}
            path="/dinner"
            targetId="home-dinner-share"
            trackLabel="Shared Year-End Dinner (Home)"
            buttonLabel="Invite Friends on WhatsApp"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-extrabold text-slate-100 transition hover:border-emerald-500/45 hover:text-emerald-300"
          />
        </div>
      </section>

      {/* Latest Ministry Updates */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-white sm:text-2xl">
              <Sparkles className="h-5 w-5 text-amber-400" />
              Latest Ministry Updates
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Announcements, special guest reveals, and leadership updates
            </p>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 hover:text-amber-300"
          >
            Meet Leadership Team
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {updates.slice(0, 6).map((upd) => (
            <article
              key={upd.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 to-slate-800/60 p-5 shadow-xl"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                      TONE_BADGE[upd.tone] || TONE_BADGE.amber
                    }`}
                  >
                    {upd.badge}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {upd.date}
                  </span>
                </div>
                <h3 className="text-base font-extrabold leading-snug text-white">
                  {upd.title}
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  {upd.summary}
                </p>
              </div>
              <div className="border-t border-slate-700/60 pt-3">
                <Link
                  href={upd.href}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 hover:text-amber-300"
                >
                  {upd.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Sessions & Events Preview */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-white sm:text-2xl">
              Sessions &amp; Events
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Don&apos;t miss our upcoming gala dinner and recent gatherings
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 hover:text-amber-300"
          >
            View All Events ({events.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {featuredEvents.map((ev) => {
            const upcoming = isEventUpcoming(ev);
            const href = ev.isDinner ? "/dinner" : `/events/${ev.id}`;
            return (
              <Link
                key={ev.id}
                href={href}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl transition hover:-translate-y-0.5 hover:border-blue-500/45"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                          upcoming
                            ? "bg-amber-500 text-slate-950"
                            : "border border-blue-500/30 bg-blue-500/15 text-blue-400"
                        }`}
                      >
                        {upcoming ? "Featured Upcoming" : "Recent Event"}
                      </span>
                      {ev.isPopular && (
                        <span className="rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-400">
                      {ev.date}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-extrabold text-white transition group-hover:text-amber-300">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-slate-400">{ev.category}</p>
                  </div>

                  <p className="line-clamp-3 text-xs leading-relaxed text-slate-300">
                    {ev.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    {ev.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-blue-400">
                    {upcoming ? "Details & RSVP" : "View Memories"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Bible Studies */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-white sm:text-2xl">
              Featured Bible Studies
            </h2>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              Revisit key scriptures, discussion notes, and anonymous Shoe Box
              Q&amp;A
            </p>
          </div>
          <Link
            href="/studies"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-400 hover:text-amber-300"
          >
            Full Archive ({studies.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredStudies.map((study) => (
            <Link
              key={study.id}
              href={`/studies/${study.id}`}
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl transition hover:-translate-y-0.5 hover:border-amber-500/45"
            >
              <div className="flex flex-col gap-2">
                <span className="w-fit rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  {study.topic}
                </span>
                <h3 className="text-base font-extrabold text-white transition group-hover:text-amber-300">
                  {study.title}
                </h3>
                <p className="text-xs text-slate-400">Led by {study.ledBy}</p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs">
                <span className="font-bold text-slate-400">{study.date}</span>
                <span className="inline-flex items-center gap-1 font-extrabold text-amber-400">
                  Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
