import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { PosterGallery } from "@/components/PosterGallery";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { isEventUpcoming } from "@/data/events";
import { DINNER_META, SITE_CONFIG } from "@/data/site";
import { getResolvedAssets } from "@/lib/assets";
import { getAllEvents, getAllStudies, getAllUpdates } from "@/lib/storage";

export const dynamic = "force-dynamic";

function parseDateParts(dateStr: string): { top: string; bottom: string } {
  const match = dateStr.match(/(\d{1,2})\w*\s+([A-Za-z]{3,9})/);
  if (match) {
    return { top: match[1].padStart(2, "0"), bottom: match[2].slice(0, 3).toUpperCase() };
  }
  const monthMatch = dateStr.match(/([A-Za-z]{3,9})\s+(\d{1,2})/);
  if (monthMatch) {
    return {
      top: monthMatch[2].padStart(2, "0"),
      bottom: monthMatch[1].slice(0, 3).toUpperCase(),
    };
  }
  return { top: "—", bottom: dateStr.slice(0, 3).toUpperCase() };
}

export default async function HomePage() {
  const assets = getResolvedAssets();
  const [updates, events, studies] = await Promise.all([
    getAllUpdates(),
    getAllEvents(),
    getAllStudies(),
  ]);

  const featuredEvents = events.slice(0, 2);
  const featuredStudies = studies.slice(0, 4);

  const inviteSrc = assets.posters["dinner-invite"];
  const mfuneSrc = assets.posters["pastor-mfune"];
  const chiwandaSrc = assets.posters["samuel-chiwanda"];

  return (
    <div className="animate-fade-up flex flex-col gap-14 md:gap-20">
      {/* Editorial Split Hero */}
      <section className="grid grid-cols-1 items-center gap-8 pt-2 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12">
        <div className="flex flex-col items-start gap-6">
          <div className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6B707A]">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            <span>{SITE_CONFIG.shortChurchName} · Young Adults</span>
          </div>

          <h1 className="text-[2.6rem] font-extrabold leading-[1.03] tracking-[-0.038em] text-ink sm:text-[3.5rem] lg:text-[4rem]">
            Grow in Faith.
            <br />
            Connect in{" "}
            <span className="font-serif font-normal italic tracking-[-0.015em] text-[#7A1624]">
              Purpose.
            </span>
          </h1>

          <p className="max-w-xl text-[15px] leading-[1.65] text-[#525660] sm:text-base">
            For young adults in Lilongwe looking for real scripture study,
            honest conversations, and community that feels like family — every
            Sabbath at {SITE_CONFIG.shortChurchName}.
          </p>

          <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link
              href="/dinner"
              className="btn-ink inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-semibold"
            >
              <span>Reserve Dinner Seat</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/studies"
              className="btn-outline inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-sm font-semibold"
            >
              <span>Explore Bible Studies</span>
            </Link>
          </div>

          {/* Grounded Editorial Metrics Strip */}
          <div className="mt-2 grid w-full grid-cols-3 gap-4 border-t border-hairline pt-6 sm:max-w-lg">
            <div>
              <div className="font-mono text-base font-bold text-ink sm:text-lg">
                Dec 19
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#6B707A]">
                Year-End Gala
              </div>
            </div>
            <div>
              <div className="font-mono text-base font-bold text-ink sm:text-lg">
                {studies.length}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#6B707A]">
                Study Archives
              </div>
            </div>
            <div>
              <div className="font-mono text-base font-bold text-ink sm:text-lg">
                Open
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#6B707A]">
                Sabbath Fellowship
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Editorial Showcase of Real Event Artwork */}
        <div className="rounded-2xl border border-hairline bg-white p-3 shadow-[0_12px_40px_rgba(17,18,20,0.06)] sm:p-4">
          <div className="grid grid-cols-[1.28fr_0.72fr] gap-2.5 sm:gap-3">
            <Link
              href="/dinner"
              className="group relative block overflow-hidden rounded-xl bg-obsidian"
            >
              {inviteSrc ? (
                <img
                  src={inviteSrc}
                  alt="End of Year Youth Dinner Official Invitation"
                  className="aspect-[3/4] h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="poster-crimson-bg flex aspect-[3/4] flex-col items-center justify-center p-5 text-center text-white">
                  <span className="font-serif text-2xl italic text-gold-light">
                    End of Year
                  </span>
                  <span className="mt-1 text-xl font-black uppercase tracking-tight">
                    Youth Dinner
                  </span>
                </div>
              )}
            </Link>

            <div className="flex flex-col gap-2.5 sm:gap-3">
              <Link
                href="/dinner"
                className="group relative flex-1 overflow-hidden rounded-xl bg-obsidian"
              >
                {mfuneSrc ? (
                  <img
                    src={mfuneSrc}
                    alt="Special Guest Pastor Dingani Mfune"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="poster-gold-bg flex h-full items-center justify-center p-3 text-center text-xs font-bold text-gold-light">
                    Pastor Dingani Mfune
                  </div>
                )}
              </Link>
              <Link
                href="/dinner"
                className="group relative flex-1 overflow-hidden rounded-xl bg-obsidian"
              >
                {chiwandaSrc ? (
                  <img
                    src={chiwandaSrc}
                    alt="Special Guest Samuel Chiwanda"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="poster-gold-bg flex h-full items-center justify-center p-3 text-center text-xs font-bold text-gold-light">
                    Samuel Chiwanda
                  </div>
                )}
              </Link>
            </div>
          </div>

          <Link
            href="/dinner"
            className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-obsidian px-4 py-3 text-white transition hover:bg-[#1a1c22]"
          >
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                Next Flagship Event · {DINNER_META.fee}
              </div>
              <div className="mt-0.5 truncate text-xs font-semibold text-neutral-100 sm:text-[13px]">
                {DINNER_META.dateDisplay} · {DINNER_META.venue}
              </div>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-gold-light">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Dark Obsidian Gala Showcase Band */}
      <section className="rounded-2xl bg-obsidian px-5 py-8 text-white shadow-xl sm:rounded-3xl sm:px-9 sm:py-11">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
              Official Posters · {DINNER_META.dateDisplay}
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
              End of Year Dinner &amp;{" "}
              <span className="font-serif font-normal italic text-gold-light">
                Special Guests
              </span>
            </h2>
            <p className="mt-1.5 text-xs text-neutral-400 sm:text-sm">
              Tap any poster to inspect full details · {DINNER_META.venue} ·{" "}
              {DINNER_META.timeDisplay}
            </p>
          </div>
          <Link
            href="/dinner"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-light transition hover:text-white"
          >
            <span>Full Dinner Info &amp; Payments</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6">
          <PosterGallery logoSrc={assets.logo} posterSrcs={assets.posters} />
        </div>

        <div className="mt-7 flex flex-col gap-2.5 border-t border-white/10 pt-6 sm:flex-row sm:flex-wrap">
          <TrackedExternalLink
            href={SITE_CONFIG.dinnerFormUrl}
            eventName="dinner_google_form"
            label="Dinner Google Form (Home Page)"
            targetId="home-dinner-cta"
            className="btn-gold inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 text-sm font-bold"
          >
            <span>Register on Google Form</span>
            <ArrowRight className="h-4 w-4" />
          </TrackedExternalLink>
          <Link
            href="/dinner#payments"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
          >
            View Payment &amp; RSVP Details
          </Link>
          <ShareWhatsAppButton
            message={`You're invited to the ${DINNER_META.title} ("${DINNER_META.theme}") on ${DINNER_META.dateLong} at ${DINNER_META.venue} · Black Tie · ${DINNER_META.fee}. Register & view details here:`}
            path="/dinner"
            targetId="home-dinner-share"
            trackLabel="Shared Year-End Dinner (Home)"
            buttonLabel="Invite Friends on WhatsApp"
            className="btn-wa inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold"
          />
        </div>
      </section>

      {/* Latest Ministry Updates — Editorial News Ledger */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A7E87]">
              Ministry Bulletin
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink sm:text-[1.75rem]">
              Latest Updates
            </h2>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>Meet Leadership Team</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {updates.slice(0, 6).map((upd) => (
            <article
              key={upd.id}
              className="editorial-card editorial-card-interactive flex flex-col justify-between gap-4 p-6"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold uppercase tracking-[0.12em] text-gold">
                    {upd.badge}
                  </span>
                  <span className="font-mono text-[#7A7E87]">{upd.date}</span>
                </div>
                <h3 className="text-[17px] font-bold leading-snug tracking-[-0.02em] text-ink">
                  {upd.title}
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#5A5D66]">
                  {upd.summary}
                </p>
              </div>
              <div className="border-t border-hairline pt-3.5">
                <Link
                  href={upd.href}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-ink transition hover:text-gold"
                >
                  <span>{upd.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Sessions & Events — Structured Date-Block Editorial Layout */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A7E87]">
              Calendar &amp; Gatherings
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink sm:text-[1.75rem]">
              Sessions &amp; Events
            </h2>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>View All Events ({events.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {featuredEvents.map((ev) => {
            const upcoming = isEventUpcoming(ev);
            const href = ev.isDinner ? "/dinner" : `/events/${ev.id}`;
            const dp = parseDateParts(ev.date);
            return (
              <Link
                key={ev.id}
                href={href}
                className="editorial-card editorial-card-interactive group flex flex-col justify-between gap-5 p-6"
              >
                <div className="flex items-start gap-4">
                  {/* Real Typographic Date Block */}
                  <div
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border text-center ${
                      upcoming
                        ? "border-obsidian bg-obsidian text-white"
                        : "border-hairline bg-well text-ink"
                    }`}
                  >
                    <span className="font-mono text-lg font-bold leading-none">
                      {dp.top}
                    </span>
                    <span
                      className={`mt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] ${
                        upcoming ? "text-gold-light" : "text-[#6B707A]"
                      }`}
                    >
                      {dp.bottom}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`font-semibold uppercase tracking-[0.12em] ${
                          upcoming ? "text-[#7A1624]" : "text-[#6B707A]"
                        }`}
                      >
                        {upcoming ? "Upcoming Flagship" : ev.category}
                      </span>
                      {ev.isPopular && (
                        <>
                          <span className="text-[#C8C3B8]">·</span>
                          <span className="font-semibold text-gold">
                            Popular
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-ink transition group-hover:text-[#7A1624]">
                      {ev.title}
                    </h3>
                    <p className="line-clamp-2 text-[13.5px] leading-relaxed text-[#5A5D66]">
                      {ev.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#5A5D66]">
                    <MapPin className="h-3.5 w-3.5 text-gold" />
                    {ev.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ink">
                    {upcoming ? "Details & RSVP" : "View Memories"}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Bible Studies — Numbered Editorial Reading Index */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A7E87]">
              Scripture &amp; Discussion
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-ink sm:text-[1.75rem]">
              Featured Bible Studies
            </h2>
          </div>
          <Link
            href="/studies"
            className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>Full Archive ({studies.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredStudies.map((study, idx) => (
            <Link
              key={study.id}
              href={`/studies/${study.id}`}
              className="editorial-card editorial-card-interactive group flex flex-col justify-between gap-4 p-5"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#8A8E96]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-gold">
                    {study.topic}
                  </span>
                </div>
                <h3 className="text-[16px] font-bold leading-snug tracking-[-0.018em] text-ink transition group-hover:text-gold">
                  {study.title}
                </h3>
                <p className="text-xs text-[#5A5D66]">Led by {study.ledBy}</p>
              </div>
              <div className="flex items-center justify-between border-t border-hairline pt-3 text-xs">
                <span className="font-mono text-[11px] text-[#7A7E87]">
                  {study.date}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-ink">
                  Read
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
