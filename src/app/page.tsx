import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  HandHeart,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { CommunityPhotoRibbon } from "@/components/CommunityPhotoRibbon";
import { HeroPhotoShowcase } from "@/components/HeroPhotoShowcase";
import LiveRadioPlayer from "@/components/LiveRadioPlayer";
import { LofiBibleReaderArt } from "@/components/LofiBibleReaderArt";
import { SabbathCheckIn } from "@/components/SabbathCheckIn";
import { SabbathCountdownStrip } from "@/components/SabbathCountdownStrip";
import { SabbathRsvpStrip } from "@/components/SabbathRsvpStrip";
import { VerseOfDayCard } from "@/components/VerseOfDayCard";
import { WeeklyPulsePoll } from "@/components/WeeklyPulsePoll";
import { EGW_BOOKS } from "@/data/egw";
import { PATCH_NOTES } from "@/data/patchNotes";
import { COMMUNITY_POLLS } from "@/data/polls";
import {
  SS_WEB_BASE,
  formatSabbathSchoolDayTitle,
  getInitialSabbathSchoolSnapshot,
} from "@/lib/sabbathSchool";
import {
  getAllEvents,
  getAllPollTallies,
  getAllStudies,
  getAllUpdates,
  getUpcomingSabbathKey,
  getWeeklyRsvpSummary,
  listWeeklyCheckIns,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

const STUDY_PHOTOS: Record<string, string> = {
  courtship: "/images/gallery/courtship-1.webp",
  "masks-we-wear": "/images/gallery/masks-we-wear-2.webp",
  "sex-and-romance": "/images/gallery/sex-and-romance-3.webp",
  "gossip-and-profanity": "/images/gallery/courtship-3.webp",
  "drugs-substance-abuse": "/images/gallery/masks-we-wear-3.webp",
  "standing-firm": "/images/gallery/standing-firm-1.webp",
};

const FEATURED_BOOK_IDS = [
  "steps-to-christ",
  "desire-of-ages",
  "great-controversy",
  "messages-to-young-people",
];

export default async function HomePage() {
  const now = new Date();
  const utcDayIndex = Math.floor(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) /
      86_400_000
  );
  const weekKey = getUpcomingSabbathKey(now);
  const [
    updates,
    events,
    studies,
    ssSnapshot,
    pollTallies,
    weeklyCheckIns,
    rsvpSummary,
  ] = await Promise.all([
    getAllUpdates(),
    getAllEvents(),
    getAllStudies(),
    getInitialSabbathSchoolSnapshot("inverse"),
    getAllPollTallies(COMMUNITY_POLLS.map((p) => p.id)),
    listWeeklyCheckIns(weekKey),
    getWeeklyRsvpSummary(weekKey),
  ]);

  const featuredEvents = events.filter((e) => !e.isDinner).slice(0, 3);
  const featuredStudies = studies.slice(0, 6);
  const featuredBooks = FEATURED_BOOK_IDS.map((id) =>
    EGW_BOOKS.find((b) => b.id === id)
  ).filter((b): b is NonNullable<typeof b> => Boolean(b));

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
    <div className="flex w-full flex-col">
      {/* BAND 1: Full-Bleed Cinema Dark Photo Slider Hero (Right Behind Transparent Header) */}
      <HeroPhotoShowcase />

      {/* BAND 1B: Live Lilongwe Sabbath Sunset Countdown Bar */}
      <SabbathCountdownStrip variant="bar" />

      {/* BAND 2: Full-Bleed Left-to-Right Panning Fellowship Photo Filmstrip */}
      <CommunityPhotoRibbon />

      {/* BAND 3: Crisp Light Photographic Grid (MKBHD "The Core Four" Inspired) */}
      <section className="w-full bg-[#F6F2EB] py-16 text-[#111215] sm:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B8281E]">
                From Our Sabbath Circles
              </p>
              <h2 className="font-display mt-1 text-4xl font-extrabold uppercase italic tracking-[0.02em] text-[#111215] sm:text-5xl">
                Bible Studies
              </h2>
            </div>
            <Link
              href="/studies"
              className="btn-ink inline-flex h-11 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.12em]"
            >
              <span>All {studies.length} Sessions</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredStudies.map((study) => {
              const photoSrc =
                STUDY_PHOTOS[study.id] || "/images/gallery/courtship-1.webp";
              return (
                <Link
                  key={study.id}
                  href={`/studies/${study.id}`}
                  className="tile-zoom group flex flex-col bg-white p-4 transition-colors"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#111215]">
                    <img
                      src={photoSrc}
                      alt={study.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <span className="absolute left-3 top-3 bg-[#0A0B0E]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                      {study.topic}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between pt-4">
                    <div>
                      <h3 className="font-display text-2xl font-extrabold uppercase italic leading-tight tracking-[0.02em] text-[#111215] transition group-hover:text-[#B8281E]">
                        {study.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-[#52555D]">
                        {study.subheading}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#E6E3DC] pt-3 text-xs font-semibold uppercase tracking-[0.06em] text-[#52555D]">
                      <span className="truncate pr-2">{study.date}</span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[#111215] transition group-hover:text-[#B8281E]">
                        <span>Open</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 4: Deep Dark Split Showcase — Live Sabbath School + 24/7 Radio + Seamless Lo-Fi Bible Reader */}
      <section className="w-full bg-[#0E1015] py-16 text-white sm:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="mb-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="text-center lg:col-span-7 lg:text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
                Study &amp; Listen Right Here
              </p>
              <h2 className="font-display mt-1 text-4xl font-extrabold uppercase italic tracking-[0.02em] text-white sm:text-5xl">
                This Week &amp; On Air
              </h2>
              <p className="mx-auto mt-2 max-w-[48ch] text-sm text-white/60 lg:mx-0">
                Settle in for your daily Sabbath School chapter or keep the 24/7
                sermon stream playing while you study.
              </p>
            </div>
            <div className="mx-auto w-full max-w-[340px] lg:col-span-5 lg:ml-auto lg:mr-0 lg:max-w-[380px]">
              <LofiBibleReaderArt />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left 7 Cols: Live Weekly Sabbath School */}
            <article className="flex flex-col justify-between gap-6 border border-white/15 bg-[#161922] p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                {ssArtwork && (
                  <div className="h-52 w-36 shrink-0 overflow-hidden bg-black ring-1 ring-white/15">
                    <img
                      src={ssArtwork}
                      alt={ssL?.title || ssQ?.title || "Sabbath School"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-[0.14em]">
                    <span className="text-[#F2A154]">Sabbath School Live</span>
                    {ssQ?.human_date && (
                      <span className="text-white/50">{ssQ.human_date}</span>
                    )}
                  </div>
                  <h3 className="font-display text-3xl font-extrabold uppercase italic leading-tight tracking-[0.02em] text-white sm:text-4xl">
                    {ssL?.title || ssQ?.title || "Weekly SDA Bible Study"}
                  </h3>
                  <p className="text-sm font-semibold text-white/85">
                    {ssCleanDayTitle
                      ? `Today: ${ssCleanDayTitle}${ssD?.date ? ` (${ssD.date})` : ""}`
                      : ssQ?.title || "Read daily studies & inline verses"}
                  </p>
                  <p className="text-sm leading-relaxed text-white/65">
                    Switch between Young Adults Study, Main Adult Study, and
                    Simplified editions, click Bible verses to read inline, and
                    share anonymous reflections on the Community Q&amp;A Board.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                <Link
                  href="/sabbath-school"
                  className="btn-copper inline-flex h-11 items-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em]"
                >
                  <span>Read This Week&apos;s Lesson</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={ssLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 border border-white/20 px-4 text-xs font-semibold uppercase tracking-[0.1em] text-white/80 transition hover:border-white hover:text-white"
                >
                  <span>Official Site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>

            {/* Right 5 Cols: 24/7 Live Radio Card (Opens In-Site Pop-Up Modal) */}
            <div className="flex lg:col-span-5">
              <LiveRadioPlayer variant="dark" />
            </div>
          </div>

          {/* Daily Scripture Promise + One-Tap 9:16 WhatsApp Status Story Card */}
          <VerseOfDayCard dayIndex={utcDayIndex} />
        </div>
      </section>

      {/* BAND 4B: Interactive Peer-to-Peer "Take a Stand" Live Polls */}
      <WeeklyPulsePoll initialTallies={pollTallies} />

      {/* BAND 4C: Sabbath Week Mood Check-In Pulse */}
      <SabbathCheckIn
        initialCheckIns={weeklyCheckIns}
        weekKey={weekKey}
        variant="dark"
      />

      {/* BAND 5: Asymmetric 50/50 Light Contrast Split — 18-Book EGW Library (MKBHD "Oldies, But Goodies" Style) */}
      <section className="w-full bg-[#F6F2EB] py-16 text-[#111215] sm:py-24">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B8281E]">
              All {EGW_BOOKS.length} Books Readable In-App
            </p>
            <h2 className="font-display text-4xl font-extrabold uppercase italic leading-[0.95] tracking-[0.02em] text-[#111215] sm:text-5xl">
              Spirit of Prophecy
              <br />
              Library
            </h2>
            <p className="max-w-[44ch] text-sm leading-relaxed text-[#52555D] sm:text-base">
              Mark the exact line where you stopped, highlight passages in 3
              colors, keep personal notes, download PDFs, and discuss chapters
              anonymously with the group.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/library"
                className="btn-ink inline-flex h-11 items-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Browse All {EGW_BOOKS.length} Books</span>
              </Link>
              <Link
                href="/community"
                className="btn-outline inline-flex h-11 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.1em]"
              >
                <MessageSquare className="h-4 w-4 text-[#B8281E]" />
                <span>Q&amp;A Board</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-7">
            {featuredBooks.map((book) => (
              <Link
                key={book.id}
                href={`/library?book=${book.id}`}
                className="tile-zoom group flex flex-col justify-between bg-white p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="bg-[#111215] px-2.5 py-1 font-display text-sm font-extrabold uppercase tracking-widest text-white">
                    {book.abbr}
                  </span>
                  <span className="text-[11px] font-semibold tabular-nums text-[#52555D]">
                    {book.year}
                  </span>
                </div>
                <div className="my-5 space-y-1.5">
                  <h3 className="font-display text-2xl font-extrabold uppercase italic leading-tight tracking-[0.02em] text-[#111215] transition group-hover:text-[#B8281E]">
                    {book.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#52555D]">
                    {book.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#111215] group-hover:text-[#B8281E]">
                  <span>Read In-App</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 6: Full-Bleed Dark Photo Banner (MKBHD "The Director's Cut" Style) */}
      <section className="relative w-full overflow-hidden bg-[#0A0B0E] py-20 text-white sm:py-28">
        <img
          src="/images/gallery/youth-hike-2.webp"
          alt="Young adults hiking Bunda Mountain"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/70"
        />

        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-5 px-5 text-center sm:px-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F2A154]">
            Area 14 · Lilongwe Central SDA
          </p>
          <h2 className="font-display text-4xl font-extrabold uppercase italic leading-[0.94] tracking-[0.02em] text-white sm:text-6xl">
            Gather With Us Every Sabbath
          </h2>
          <p className="max-w-[50ch] text-sm leading-relaxed text-white/80 sm:text-base">
            Bring a friend, drop an anonymous prayer request, share a reflection
            on the Q&amp;A Board, or jump into our Young Adults WhatsApp group.
          </p>
          <SabbathRsvpStrip initialSummary={rsvpSummary} />
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/prayer"
              className="btn-copper inline-flex h-11 items-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em]"
            >
              <HandHeart className="h-4 w-4" />
              <span>Prayer Wall</span>
            </Link>
            <Link
              href="/join"
              className="inline-flex h-11 items-center gap-2 border border-white/35 bg-white/10 px-6 text-xs font-bold uppercase tracking-[0.12em] text-white backdrop-blur-sm transition hover:bg-white hover:text-[#0A0B0E]"
            >
              <span>Join WhatsApp</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* BAND 7: Minimal Dark Obsidian Index — Events + Updates & Patch Notes (Zero Floating Boxes) */}
      <section className="w-full bg-[#0A0B0E] py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left 7 Cols: Events & Ministry Updates */}
          <div className="space-y-6 lg:col-span-7">
            <div className="flex items-end justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A154]">
                  Fellowship &amp; News
                </p>
                <h2 className="font-display mt-1 text-3xl font-extrabold uppercase italic tracking-[0.02em] text-white sm:text-4xl">
                  Events &amp; Updates
                </h2>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.1em] text-white/75 transition hover:text-[#B8281E]"
              >
                <span>All Events</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-white/10">
              {updates.slice(0, 3).map((upd) => (
                <Link
                  key={upd.id}
                  href={upd.href}
                  className="group flex flex-col justify-between gap-2 py-4 transition sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em]">
                      <span className="text-[#F2A154]">{upd.badge}</span>
                      <span className="text-white/40">{upd.date}</span>
                    </div>
                    <h3 className="text-base font-semibold text-white transition group-hover:text-[#F2A154]">
                      {upd.title}
                    </h3>
                    <p className="line-clamp-1 text-xs text-white/60">
                      {upd.summary}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-white" />
                </Link>
              ))}

              {featuredEvents.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/events/${ev.id}`}
                  className="group flex flex-col justify-between gap-2 py-4 transition sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/50">
                      <span>{ev.category}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#B8281E]" />
                        {ev.location}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white transition group-hover:text-[#F2A154]">
                      {ev.title}
                    </h3>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-white/60 group-hover:text-white">
                    <span>{ev.date}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Right 5 Cols: Patch Notes Ledger */}
          <div className="space-y-6 lg:col-span-5">
            <div className="flex items-end justify-between gap-4 border-b border-white/15 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A154]">
                  {PATCH_NOTES[0]?.version || "Latest"}
                </p>
                <h2 className="font-display mt-1 text-3xl font-extrabold uppercase italic tracking-[0.02em] text-white sm:text-4xl">
                  Patch Notes
                </h2>
              </div>
              <Link
                href="/patch-notes"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.1em] text-white/75 transition hover:text-[#B8281E]"
              >
                <span>Full Log</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {PATCH_NOTES[0] && (
              <div className="divide-y divide-white/10">
                {PATCH_NOTES[0].items.map((item, idx) => (
                  <div key={idx} className="space-y-1.5 py-4 first:pt-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#F2A154]">
                      {item.category === "feature"
                        ? "New Feature"
                        : item.category === "books"
                          ? "New Books"
                          : item.category === "content"
                            ? "New Content"
                            : "Improvement"}
                    </span>
                    <h3 className="text-sm font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-white/60">
                      {item.description}
                    </p>
                    {item.href && item.linkLabel && (
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-1 pt-1 text-[11px] font-bold uppercase tracking-[0.1em] text-white/85 transition hover:text-[#B8281E]"
                      >
                        <span>{item.linkLabel}</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
