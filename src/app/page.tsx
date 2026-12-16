import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronRight, MapPin } from "lucide-react";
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
    return {
      top: match[1].padStart(2, "0"),
      bottom: match[2].slice(0, 3).toUpperCase(),
    };
  }
  const monthMatch = dateStr.match(/([A-Za-z]{3,9})\s+(\d{1,2})/);
  if (monthMatch) {
    return {
      top: monthMatch[2].padStart(2, "0"),
      bottom: monthMatch[1].slice(0, 3).toUpperCase(),
    };
  }
  return { top: "26", bottom: dateStr.slice(0, 3).toUpperCase() };
}

export default async function HomePage() {
  const assets = getResolvedAssets();
  const [updates, events, studies] = await Promise.all([
    getAllUpdates(),
    getAllEvents(),
    getAllStudies(),
  ]);

  const featuredEvents = events.slice(0, 2);
  const featuredStudies = studies.slice(0, 5);

  const inviteSrc = assets.posters["dinner-invite"];
  const mfuneSrc = assets.posters["pastor-mfune"];
  const chiwandaSrc = assets.posters["samuel-chiwanda"];

  return (
    <div className="animate-fade-up flex flex-col gap-16 md:gap-20">
      {/* Split Hero */}
      <section className="grid grid-cols-1 items-center gap-8 pt-2 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        <div className="flex flex-col items-start gap-5">
          <p className="text-sm font-semibold text-crimson">
            {SITE_CONFIG.shortChurchName}, Area 14
          </p>

          <h1 className="font-heading text-[2.45rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[3.25rem] lg:text-[3.65rem]">
            Grow in Faith.
            <br />
            Connect in Purpose.
          </h1>

          <p className="max-w-lg text-[15.5px] leading-[1.65] text-[#4E525C] sm:text-[17px]">
            Young adults at Lilongwe Central SDA gathering every Sabbath for
            honest Bible study, prayer, and real community.
          </p>

          <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row">
            <Link
              href="/dinner"
              className="btn-ink inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold"
            >
              <span>Year-End Youth Dinner</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/studies"
              className="btn-outline inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold"
            >
              <span>Browse Bible Studies</span>
            </Link>
          </div>

          {/* Grounded Practical Info Row */}
          <dl className="mt-3 grid w-full grid-cols-3 gap-4 border-t border-hairline pt-5 sm:max-w-lg">
            <div>
              <dt className="text-xs font-medium text-[#6B707A]">Next Dinner</dt>
              <dd className="mt-0.5 text-sm font-bold tabular-nums text-ink sm:text-[15px]">
                Sat, 19 Dec
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#6B707A]">Church</dt>
              <dd className="mt-0.5 text-sm font-bold text-ink sm:text-[15px]">
                Area 14
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#6B707A]">Bible Studies</dt>
              <dd className="mt-0.5 text-sm font-bold tabular-nums text-ink sm:text-[15px]">
                {studies.length} Sessions
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Column: Clean Framed Poster Collage (Zero Cropping) */}
        <div className="editorial-card p-3 sm:p-3.5">
          <div className="grid grid-cols-[1.24fr_0.76fr] gap-2.5">
            <Link
              href="/dinner"
              className="group relative flex items-center justify-center overflow-hidden rounded-lg bg-[#27060b]"
            >
              {inviteSrc ? (
                <img
                  src={inviteSrc}
                  alt="End of Year Youth Dinner Invitation"
                  className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.015]"
                />
              ) : (
                <div className="poster-crimson-bg flex aspect-[4/5] w-full flex-col items-center justify-center p-5 text-center text-white">
                  <span className="text-xl font-bold">End of Year Dinner</span>
                </div>
              )}
            </Link>

            <div className="flex flex-col gap-2.5">
              <Link
                href="/dinner"
                className="group relative flex-1 overflow-hidden rounded-lg bg-[#12100c]"
              >
                {mfuneSrc ? (
                  <img
                    src={mfuneSrc}
                    alt="Guest Speaker Pastor Dingani Mfune"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="poster-gold-bg flex h-full items-center justify-center p-3 text-center text-xs font-bold text-gold-light">
                    Pastor Dingani Mfune
                  </div>
                )}
              </Link>
              <Link
                href="/dinner"
                className="group relative flex-1 overflow-hidden rounded-lg bg-[#12100c]"
              >
                {chiwandaSrc ? (
                  <img
                    src={chiwandaSrc}
                    alt="Guest Speaker Samuel Chiwanda"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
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
            className="mt-2.5 flex items-center justify-between gap-3 rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-ink transition hover:border-[#C5C0B5] hover:bg-well"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-crimson">
                End of Year Youth Dinner ({DINNER_META.fee})
              </div>
              <div className="mt-0.5 truncate text-xs text-[#575B64]">
                {DINNER_META.dateDisplay} at {DINNER_META.venue}
              </div>
            </div>
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-hairline bg-white text-ink">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      {/* Posters Gallery Section */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
              End of Year Dinner &amp; Special Guests
            </h2>
            <p className="mt-1 text-sm text-[#575B64]">
              {DINNER_META.dateDisplay} at {DINNER_META.venue} (
              {DINNER_META.timeDisplay}). Tap any poster to view full size.
            </p>
          </div>
          <Link
            href="/dinner"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>Dinner info &amp; payments</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <PosterGallery logoSrc={assets.logo} posterSrcs={assets.posters} />

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap">
          <TrackedExternalLink
            href={SITE_CONFIG.dinnerFormUrl}
            eventName="dinner_google_form"
            label="Dinner Google Form (Home Page)"
            targetId="home-dinner-cta"
            className="btn-ink inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold"
          >
            <span>Register on Google Form</span>
            <ArrowRight className="h-4 w-4" />
          </TrackedExternalLink>
          <Link
            href="/dinner#payments"
            className="btn-outline inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold"
          >
            View Payment &amp; RSVP Details
          </Link>
          <ShareWhatsAppButton
            message={`You're invited to the ${DINNER_META.title} ("${DINNER_META.theme}") on ${DINNER_META.dateLong} at ${DINNER_META.venue} (Black Tie, ${DINNER_META.fee}). Register and view details here:`}
            path="/dinner"
            targetId="home-dinner-share"
            trackLabel="Shared Year-End Dinner (Home)"
            buttonLabel="Invite Friends on WhatsApp"
            className="btn-wa inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold"
          />
        </div>
      </section>

      {/* Latest Updates: Open Top-Ruled Editorial Columns (No Boxed Card Monotony) */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
              Latest Updates
            </h2>
            <p className="mt-1 text-sm text-[#575B64]">
              Announcements, leadership news, and ticket updates from the team.
            </p>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>Meet our leaders</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {updates.slice(0, 6).map((upd) => (
            <article
              key={upd.id}
              className="flex flex-col justify-between gap-4 border-t-2 border-ink/15 pt-5"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-gold">{upd.badge}</span>
                  <span className="tabular-nums text-[#6B707A]">{upd.date}</span>
                </div>
                <h3 className="font-heading text-[18px] font-bold leading-snug tracking-[-0.015em] text-ink">
                  {upd.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#575B64]">
                  {upd.summary}
                </p>
              </div>
              <Link
                href={upd.href}
                className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-ink transition hover:text-crimson"
              >
                <span>{upd.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Sessions & Events: Structured Two-Column Event Cards */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
              Events &amp; Gatherings
            </h2>
            <p className="mt-1 text-sm text-[#575B64]">
              Upcoming fellowship gatherings and recent church outings.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>All events ({events.length})</span>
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
                className="editorial-card editorial-card-interactive group flex flex-col justify-between gap-5 p-5 sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg border text-center ${
                      upcoming
                        ? "border-crimson/25 bg-crimson/[0.06] text-crimson"
                        : "border-hairline bg-well text-ink"
                    }`}
                  >
                    <span className="font-heading text-lg font-bold leading-none tabular-nums">
                      {dp.top}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide">
                      {dp.bottom}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          upcoming ? "text-crimson" : "text-[#6B707A]"
                        }`}
                      >
                        {upcoming ? "Upcoming Event" : ev.category}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg font-bold tracking-[-0.015em] text-ink transition group-hover:text-crimson">
                      {ev.title}
                    </h3>
                    <p className="line-clamp-2 text-sm leading-relaxed text-[#575B64]">
                      {ev.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#575B64]">
                    <MapPin className="h-3.5 w-3.5 text-gold" />
                    {ev.location}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ink">
                    {upcoming ? "Details & RSVP" : "View Photos"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Bible Studies: Crisp Scannable Reading List */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
              Recent Bible Studies
            </h2>
            <p className="mt-1 text-sm text-[#575B64]">
              Session notes, clickable scriptures, and anonymous Shoe Box
              questions.
            </p>
          </div>
          <Link
            href="/studies"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>View all {studies.length} studies</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="editorial-card divide-y divide-hairline overflow-hidden">
          {featuredStudies.map((study) => (
            <Link
              key={study.id}
              href={`/studies/${study.id}`}
              className="group flex flex-col gap-2 px-5 py-4 transition hover:bg-paper sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-heading text-[16px] font-bold text-ink transition group-hover:text-crimson">
                    {study.title}
                  </h3>
                  <span className="rounded-full bg-well px-2.5 py-0.5 text-[11px] font-medium text-[#575B64]">
                    {study.topic}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#6B707A]">
                  Led by {study.ledBy}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                <span className="text-xs font-medium tabular-nums text-[#6B707A]">
                  {study.date}
                </span>
                <ChevronRight className="h-4 w-4 text-[#8A8E96] transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
