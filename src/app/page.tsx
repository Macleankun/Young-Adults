import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, ChevronRight, ExternalLink, MapPin } from "lucide-react";
import { PosterGallery } from "@/components/PosterGallery";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { EGW_BOOKS } from "@/data/egw";
import { isEventUpcoming } from "@/data/events";
import { DINNER_META, SITE_CONFIG } from "@/data/site";
import { getResolvedAssets } from "@/lib/assets";
import { SS_WEB_BASE, getInitialSabbathSchoolSnapshot } from "@/lib/sabbathSchool";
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
  const [updates, events, studies, ssSnapshot] = await Promise.all([
    getAllUpdates(),
    getAllEvents(),
    getAllStudies(),
    getInitialSabbathSchoolSnapshot("inverse"),
  ]);

  const ssQ = ssSnapshot.quarterlyData?.quarterly ?? null;
  const ssL = ssSnapshot.lessonData?.lesson ?? null;
  const ssD = ssSnapshot.dayData ?? null;
  const localEgwCount = EGW_BOOKS.filter((b) => b.hasLocalReader).length;

  const leadUpdate = updates[0];
  const sideUpdates = updates.slice(1, 4);
  const featuredEvents = events.slice(0, 2);
  const featuredStudies = studies.slice(0, 5);

  const inviteSrc = assets.posters["dinner-invite"];
  const mfuneSrc = assets.posters["pastor-mfune"];
  const chiwandaSrc = assets.posters["samuel-chiwanda"];

  return (
    <div className="animate-fade-up flex flex-col gap-20 md:gap-24">
      {/* Asymmetric Editorial Split Hero (No Box Around the Visual) */}
      <section className="grid grid-cols-1 items-center gap-10 pt-2 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
        <div className="flex flex-col items-start gap-6">
          <p className="text-sm font-semibold text-copper">
            {SITE_CONFIG.shortChurchName}, Area 14
          </p>

          <h1 className="font-heading text-[2.65rem] font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-[3.5rem] lg:text-[4rem]">
            Grow in Faith.
            <br />
            Connect in Purpose.
          </h1>

          <p className="max-w-[50ch] text-[16px] leading-[1.65] text-[#3C5565] sm:text-[17.5px]">
            Young adults at Lilongwe Central SDA gathering every Sabbath for
            honest Bible study, prayer, and real community.
          </p>

          <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link
              href="/sabbath-school"
              className="btn-copper inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold"
            >
              <span>Weekly Sabbath School</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/library"
              className="btn-ink inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold"
            >
              <BookOpen className="h-4 w-4" />
              <span>Ellen G. White Library</span>
            </Link>
            <Link
              href="/studies"
              className="btn-outline inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold"
            >
              <span>Bible Studies</span>
            </Link>
          </div>

          {/* Grounded Practical Info Row */}
          <dl className="mt-2 grid w-full grid-cols-3 gap-6 border-t border-hairline pt-6 sm:max-w-lg">
            <div>
              <dt className="text-xs font-medium text-[#546E7E]">Next Dinner</dt>
              <dd className="mt-1 text-sm font-bold tabular-nums text-ink sm:text-[15px]">
                Sat, 19 Dec
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#546E7E]">Church</dt>
              <dd className="mt-1 text-sm font-bold text-ink sm:text-[15px]">
                Area 14
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#546E7E]">
                Bible Studies
              </dt>
              <dd className="mt-1 text-sm font-bold tabular-nums text-ink sm:text-[15px]">
                {studies.length} Sessions
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Column: Borderless Floating Editorial Collage Directly on Mist Canvas */}
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-[1.24fr_0.76fr] gap-3">
            <Link
              href="/dinner"
              className="group relative flex items-center justify-center overflow-hidden rounded-xl bg-[#27060b] shadow-[0_14px_34px_-12px_rgba(16,42,58,0.28)]"
            >
              {inviteSrc ? (
                <img
                  src={inviteSrc}
                  alt="End of Year Youth Dinner Invitation"
                  className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.015]"
                />
              ) : (
                <div className="poster-crimson-bg flex aspect-[4/5] w-full items-center justify-center p-5 text-white">
                  <span className="font-heading text-xl font-semibold">
                    End of Year Dinner
                  </span>
                </div>
              )}
            </Link>

            <div className="flex flex-col gap-3">
              <Link
                href="/dinner"
                className="group relative flex-1 overflow-hidden rounded-xl bg-[#12100c] shadow-[0_12px_28px_-12px_rgba(16,42,58,0.24)]"
              >
                {mfuneSrc ? (
                  <img
                    src={mfuneSrc}
                    alt="Guest Speaker Pastor Dingani Mfune"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="poster-gold-bg flex h-full items-center justify-center p-3 text-center text-xs font-bold text-white">
                    Pastor Dingani Mfune
                  </div>
                )}
              </Link>
              <Link
                href="/dinner"
                className="group relative flex-1 overflow-hidden rounded-xl bg-[#12100c] shadow-[0_12px_28px_-12px_rgba(16,42,58,0.24)]"
              >
                {chiwandaSrc ? (
                  <img
                    src={chiwandaSrc}
                    alt="Guest Speaker Samuel Chiwanda"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="poster-gold-bg flex h-full items-center justify-center p-3 text-center text-xs font-bold text-white">
                    Samuel Chiwanda
                  </div>
                )}
              </Link>
            </div>
          </div>

          <Link
            href="/dinner"
            className="editorial-card editorial-card-interactive flex items-center justify-between gap-3 px-4 py-3 text-ink"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-copper">
                End of Year Youth Dinner ({DINNER_META.fee})
              </div>
              <div className="mt-0.5 truncate text-xs text-[#466070]">
                {DINNER_META.dateDisplay} at {DINNER_META.venue}
              </div>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper text-ink">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Weekly Study & Spiritual Reading: Asymmetric 7/5 Editorial Spread */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
              Weekly Study &amp; Spiritual Reading
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
              Follow the global SDA Sabbath School guide each week and read
              Ellen G. White classics directly on the site.
            </p>
          </div>
          <Link
            href="/sabbath-school"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>Open Sabbath School</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <article className="editorial-card flex flex-col justify-between gap-5 p-6 sm:p-7 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-copper">
                  Sabbath School Live (InVerse &amp; Adult)
                </span>
                {ssQ?.human_date && (
                  <span className="tabular-nums text-[#546E7E]">
                    {ssQ.human_date}
                  </span>
                )}
              </div>
              <h3 className="font-heading text-2xl font-semibold leading-snug text-ink">
                {ssL?.title || ssQ?.title || "Weekly SDA Bible Study Guide"}
              </h3>
              <p className="text-sm font-medium text-[#3C5565]">
                {ssD
                  ? `Today's Reading: ${ssD.title}${ssD.date ? ` (${ssD.date})` : ""}`
                  : ssQ?.title || "Streaming live from sabbath.school"}
              </p>
              <p className="max-w-[56ch] text-sm leading-relaxed text-[#466070]">
                Read each day&apos;s lesson with clickable inline Bible verses,
                switch between InVerse for Young Adults and Standard Adult, and
                track your weekly study progress.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-hairline pt-4">
              <Link
                href="/sabbath-school"
                className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
              >
                <span>Read This Week&apos;s Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={SS_WEB_BASE}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
              >
                <span>sabbath.school</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>

          <article className="editorial-card flex flex-col justify-between gap-5 p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-copper">
                  Ellen G. White Library
                </span>
                <span className="tabular-nums text-[#546E7E]">
                  {localEgwCount} In-App · {EGW_BOOKS.length} Total
                </span>
              </div>
              <h3 className="font-heading text-2xl font-semibold leading-snug text-ink">
                Spirit of Prophecy Classics
              </h3>
              <p className="text-sm leading-relaxed text-[#466070]">
                Read <strong>Steps to Christ</strong>,{" "}
                <strong>The Acts of the Apostles</strong>,{" "}
                <strong>The Adventist Home</strong>, and{" "}
                <strong>The Great Controversy</strong> chapter by chapter in our
                built-in reader or download the original PDFs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-hairline pt-4">
              <Link
                href="/library?book=steps-to-christ"
                className="btn-copper inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
              >
                <span>Read Steps to Christ</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/library"
                className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
              >
                <span>Full Library</span>
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Posters Editorial Spread */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
              End of Year Dinner &amp; Special Guests
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
              {DINNER_META.dateDisplay} at {DINNER_META.venue} (
              {DINNER_META.timeDisplay}). Select any poster to view full details.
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

      {/* Latest Updates: Asymmetric Front-Page Magazine Split (No 3 Identical Boxes) */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
              Latest Updates
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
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

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.28fr_0.72fr] lg:items-start">
          {/* Lead Featured Announcement */}
          {leadUpdate && (
            <article className="editorial-card flex flex-col justify-between gap-5 p-6 sm:p-8">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-copper">
                    {leadUpdate.badge}
                  </span>
                  <span className="tabular-nums text-[#546E7E]">
                    {leadUpdate.date}
                  </span>
                </div>
                <h3 className="font-heading text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink sm:text-[1.75rem]">
                  {leadUpdate.title}
                </h3>
                <p className="max-w-[58ch] text-[15px] leading-relaxed text-[#3C5565]">
                  {leadUpdate.summary}
                </p>
              </div>
              <Link
                href={leadUpdate.href}
                className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-ink transition hover:text-copper"
              >
                <span>{leadUpdate.ctaLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </article>
          )}

          {/* Secondary Stacked Marginalia Column (Directly on Mist Canvas) */}
          <div className="flex flex-col divide-y divide-hairline">
            {sideUpdates.map((upd, idx) => (
              <article
                key={upd.id}
                className={`flex flex-col gap-2.5 ${
                  idx === 0 ? "pb-6" : "py-6"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-copper">{upd.badge}</span>
                  <span className="tabular-nums text-[#546E7E]">{upd.date}</span>
                </div>
                <h3 className="font-heading text-lg font-semibold leading-snug text-ink">
                  {upd.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#466070]">
                  {upd.summary}
                </p>
                <Link
                  href={upd.href}
                  className="mt-1 inline-flex w-fit items-center gap-1 text-xs font-semibold text-ink transition hover:text-copper"
                >
                  <span>{upd.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Events & Gatherings: Asymmetric 7/5 Split */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
              Events &amp; Gatherings
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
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

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {featuredEvents.map((ev, idx) => {
            const upcoming = isEventUpcoming(ev);
            const href = ev.isDinner ? "/dinner" : `/events/${ev.id}`;
            const dp = parseDateParts(ev.date);
            return (
              <Link
                key={ev.id}
                href={href}
                className={`editorial-card editorial-card-interactive group flex flex-col justify-between gap-5 p-6 ${
                  idx === 0 ? "lg:col-span-7" : "lg:col-span-5"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg text-center ${
                      upcoming
                        ? "bg-copper/12 text-copper"
                        : "bg-paper text-ink"
                    }`}
                  >
                    <span className="font-heading text-lg font-semibold leading-none tabular-nums">
                      {dp.top}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wide">
                      {dp.bottom}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <span
                      className={`text-xs font-semibold ${
                        upcoming ? "text-copper" : "text-[#546E7E]"
                      }`}
                    >
                      {upcoming ? "Upcoming Event" : ev.category}
                    </span>
                    <h3 className="font-heading text-xl font-semibold text-ink transition group-hover:text-copper">
                      {ev.title}
                    </h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#466070]">
                      {ev.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-hairline pt-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#466070]">
                    <MapPin className="h-3.5 w-3.5 text-copper" />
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

      {/* Recent Bible Studies: Swiss 35/65 Split Open Reading Ledger */}
      <section className="grid grid-cols-1 gap-8 border-t border-hairline pt-12 lg:grid-cols-[0.35fr_0.65fr] lg:items-start">
        <div className="space-y-3">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
            Recent Bible Studies
          </h2>
          <p className="text-sm leading-relaxed text-[#466070]">
            Revisit key scriptures, discussion notes, photo albums, and
            anonymous Shoe Box questions from our Sabbath sessions.
          </p>
          <Link
            href="/studies"
            className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>View all {studies.length} studies</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-hairline border-t border-hairline lg:border-t-0">
          {featuredStudies.map((study) => (
            <Link
              key={study.id}
              href={`/studies/${study.id}`}
              className="group flex flex-col gap-2 py-4 transition first:pt-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-heading text-lg font-semibold text-ink transition group-hover:text-copper">
                    {study.title}
                  </h3>
                  <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-[#466070]">
                    {study.topic}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#546E7E]">
                  Led by {study.ledBy}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                <span className="text-xs font-medium tabular-nums text-[#546E7E]">
                  {study.date}
                </span>
                <ChevronRight className="h-4 w-4 text-[#6C8494] transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
