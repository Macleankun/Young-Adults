import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { EGW_BOOKS } from "@/data/egw";
import { isEventUpcoming } from "@/data/events";
import { PATCH_NOTES } from "@/data/patchNotes";
import { SITE_CONFIG } from "@/data/site";
import { CommunityPhotoRibbon } from "@/components/CommunityPhotoRibbon";
import LiveRadioPlayer from "@/components/LiveRadioPlayer";
import {
  SS_WEB_BASE,
  formatSabbathSchoolDayTitle,
  getInitialSabbathSchoolSnapshot,
} from "@/lib/sabbathSchool";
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
  const [updates, events, studies, ssSnapshot] = await Promise.all([
    getAllUpdates(),
    getAllEvents(),
    getAllStudies(),
    getInitialSabbathSchoolSnapshot("inverse"),
  ]);

  const leadUpdate = updates[0];
  const sideUpdates = updates.slice(1, 4);
  const featuredEvents = events.filter((e) => !e.isDinner).slice(0, 2);
  const featuredStudies = studies.slice(0, 6);

  const ssQ = ssSnapshot.quarterlyData?.quarterly ?? null;
  const ssL = ssSnapshot.lessonData?.lesson ?? null;
  const ssD = ssSnapshot.dayData ?? null;
  const ssCleanDayTitle = formatSabbathSchoolDayTitle(ssD?.title);
  const ssArtwork = ssL?.cover || ssQ?.cover || null;
  const ssLiveUrl =
    ssQ && ssL && ssD
      ? `${SS_WEB_BASE}/en/${encodeURIComponent(ssQ.id)}/${encodeURIComponent(ssL.id)}/${encodeURIComponent(ssD.id)}`
      : `${SS_WEB_BASE}/en`;

  return (
    <div className="animate-fade-up flex flex-col gap-20 md:gap-24">
      {/* Top Opening: Panning Fellowship Photo Ribbon + Asymmetric Editorial Split Hero */}
      <div className="flex flex-col gap-10 md:gap-12">
        <CommunityPhotoRibbon />

        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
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
            weekly Bible study, Spirit of Prophecy reading, prayer, and genuine
            community.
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
              href="/community"
              className="btn-outline inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-semibold"
            >
              <MessageSquare className="h-4 w-4 text-copper" />
              <span>Q&amp;A Board</span>
            </Link>
          </div>

          {/* Grounded Practical Info Row */}
          <dl className="mt-2 grid w-full grid-cols-3 gap-6 border-t border-hairline pt-6 sm:max-w-lg">
            <div>
              <dt className="text-xs font-medium text-[#546E7E]">EGW Books</dt>
              <dd className="mt-1 text-sm font-bold tabular-nums text-ink sm:text-[15px]">
                {EGW_BOOKS.length} In-App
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

        {/* Right Column: Live This Week's Study Card + Concluded Dinner Note */}
        <div className="flex flex-col gap-3.5">
          <Link
            href="/sabbath-school"
            className="editorial-card editorial-card-interactive group overflow-hidden p-5 sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {ssArtwork && (
                <div className="h-44 w-32 shrink-0 overflow-hidden rounded-lg bg-well shadow-md">
                  <img
                    src={ssArtwork}
                    alt={ssL?.title || ssQ?.title || "Sabbath School"}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-xs font-semibold text-copper">
                  This Week&apos;s Sabbath School · Young Adults
                </p>
                <h2 className="font-heading text-2xl font-semibold leading-snug text-ink transition group-hover:text-copper">
                  {ssL?.title || ssQ?.title || "Weekly Bible Study Guide"}
                </h2>
                <p className="text-sm font-medium text-[#3C5565]">
                  {ssCleanDayTitle
                    ? `Today: ${ssCleanDayTitle}${ssD?.date ? ` (${ssD.date})` : ""}`
                    : ssQ?.title || "Read daily studies & inline verses"}
                </p>
                <span className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-ink">
                  <span>Open Today&apos;s Reading</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>

          <LiveRadioPlayer />

          <Link
            href="/dinner"
            className="editorial-card editorial-card-interactive flex items-center justify-between gap-3 px-4 py-3.5 text-ink"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-emerald-800">
                  2026 End of Year Youth Dinner · Concluded
                </div>
                <div className="mt-0.5 truncate text-xs text-[#466070]">
                  Thank you to everyone who came! Recap &amp; memories inside.
                </div>
              </div>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper text-ink">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>
      </div>

      {/* Weekly Study & Spiritual Reading: Asymmetric 7/5 Editorial Spread */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
              Weekly Study &amp; Spiritual Reading
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
              Study the weekly Sabbath School lesson together and read all{" "}
              {EGW_BOOKS.length} Ellen G. White classics directly on this site.
            </p>
          </div>
          <Link
            href="/community"
            className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
          >
            <span>Community Answers &amp; Q&amp;A</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <article className="editorial-card flex flex-col justify-between gap-5 p-6 sm:p-7 lg:col-span-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-copper">
                  Sabbath School Live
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
                {ssCleanDayTitle
                  ? `Today's Study: ${ssCleanDayTitle}${ssD?.date ? ` (${ssD.date})` : ""}`
                  : ssQ?.title || "Live weekly lessons for Young Adults & Adults"}
              </p>
              <p className="max-w-[56ch] text-sm leading-relaxed text-[#466070]">
                Switch between Young Adults Study, Main Adult Study, and
                Simplified editions, click Bible verses to read them inline, and
                share anonymous answers to the reflection questions.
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
                href={ssLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
              >
                <span>Official Site</span>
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
                  All {EGW_BOOKS.length} Books Readable In-App
                </span>
              </div>
              <h3 className="font-heading text-2xl font-semibold leading-snug text-ink">
                Spirit of Prophecy Classics
              </h3>
              <p className="text-sm leading-relaxed text-[#466070]">
                Read <strong>Steps to Christ</strong>,{" "}
                <strong>The Desire of Ages</strong>,{" "}
                <strong>The Great Controversy</strong>,{" "}
                <strong>Messages to Young People</strong>, and 14 more books
                with line bookmarks, highlighting, personal notes, and Q&amp;A.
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
                <span>Browse All {EGW_BOOKS.length}</span>
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* Latest Updates: Asymmetric Front-Page Magazine Split */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
              Latest Updates
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
              Announcements, leadership news, and ministry updates from the team.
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

      {/* Events & Gatherings */}
      {featuredEvents.length > 0 && (
        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
                Events &amp; Gatherings
              </h2>
              <p className="mt-1 text-sm text-[#466070]">
                Fellowship gatherings, vespers, and recent church outings.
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
              const href = `/events/${ev.id}`;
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
                      View Photos
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Bible Studies: Swiss 35/65 Split Open Reading Ledger */}
      <section className="grid grid-cols-1 gap-8 border-t border-hairline pt-12 lg:grid-cols-[0.35fr_0.65fr] lg:items-start">
        <div className="space-y-3">
          <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
            Recent Bible Studies
          </h2>
          <p className="text-sm leading-relaxed text-[#466070]">
            Revisit key scriptures, interactive takeaways, ice breakers, photo
            albums, and anonymous Shoe Box questions from our Sabbath sessions.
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

      {/* Patch Notes: What's New on the Site */}
      {PATCH_NOTES[0] && (
        <section className="flex flex-col gap-6 border-t border-hairline pt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-copper">
                {PATCH_NOTES[0].version} · {PATCH_NOTES[0].date}
              </p>
              <h2 className="font-heading mt-1 text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
                Patch Notes
              </h2>
              <p className="mt-1 text-sm text-[#466070]">
                Recent features, newly added books, and fresh Bible study
                content across the site.
              </p>
            </div>
            <Link
              href="/patch-notes"
              className="inline-flex items-center gap-1 text-sm font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:decoration-ink"
            >
              <span>View all patch notes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {PATCH_NOTES[0].items.map((item, idx) => {
              const badgeLabel =
                item.category === "feature"
                  ? "New Feature"
                  : item.category === "books"
                    ? "New Books"
                    : item.category === "content"
                      ? "New Content"
                      : "Improvement";
              const badgeTone =
                item.category === "feature"
                  ? "bg-[#FBF0EA] text-copper"
                  : item.category === "books"
                    ? "bg-emerald-50 text-emerald-800"
                    : item.category === "content"
                      ? "bg-well text-ink"
                      : "bg-paper text-[#466070]";

              return (
                <article
                  key={idx}
                  className="editorial-card flex flex-col justify-between gap-3 p-5"
                >
                  <div className="space-y-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeTone}`}
                    >
                      {badgeLabel}
                    </span>
                    <h3 className="font-heading text-lg font-semibold leading-snug text-ink">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#466070]">
                      {item.description}
                    </p>
                  </div>
                  {item.href && item.linkLabel && (
                    <Link
                      href={item.href}
                      className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-ink transition hover:text-copper"
                    >
                      <span>{item.linkLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
