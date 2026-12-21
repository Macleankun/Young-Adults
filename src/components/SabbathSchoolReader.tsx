"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  RefreshCw,
  Type,
  X,
} from "lucide-react";
import {
  SS_API_BASE,
  SS_TRACKS,
  SS_WEB_BASE,
  filterQuarterliesByTrack,
  isDateInRange,
  pickActiveDay,
  pickActiveLesson,
  pickActiveQuarterly,
  type SsDayRead,
  type SsInitialSnapshot,
  type SsLessonDetail,
  type SsQuarterlyDetail,
  type SsQuarterlySummary,
  type SsTrackId,
} from "@/lib/sabbathSchool";
import { useUI } from "./ToastProvider";

const STORAGE_COMPLETED_KEY = "ya_ss_completed_v1";
const STORAGE_PREFS_KEY = "ya_reader_prefs_v1";
const FONT_SIZES = ["sm", "md", "lg", "xl"] as const;
type FontSize = (typeof FONT_SIZES)[number];

const SIZE_CLASSES: Record<FontSize, string> = {
  sm: "text-[15px]",
  md: "text-[16.5px]",
  lg: "text-[18.5px]",
  xl: "text-[20.5px]",
};

const DAY_NAMES = [
  "Sabbath",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

function sanitizeLessonHtml(rawHtml: string): string {
  if (typeof window === "undefined" || !rawHtml) return rawHtml || "";
  const tpl = document.createElement("template");
  tpl.innerHTML = rawHtml;
  tpl.content
    .querySelectorAll("script, style, iframe, object, embed, form, input, button")
    .forEach((el) => el.remove());

  tpl.content.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
      } else if (name === "href" && /^\s*javascript:/i.test(attr.value)) {
        el.removeAttribute(attr.name);
      }
    });
    if (el.tagName === "A") {
      if (el.classList.contains("verse") && el.getAttribute("verse")) {
        el.removeAttribute("href");
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        el.setAttribute("title", "Read Bible passage");
      } else if (el.getAttribute("href")) {
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    }
  });
  return tpl.innerHTML;
}

interface VerseModalState {
  label: string;
  refs: string[];
  versionIdx: number;
}

export function SabbathSchoolReader({
  initial,
}: {
  initial: SsInitialSnapshot;
}) {
  const { showToast } = useUI();

  const [quarterlies, setQuarterlies] = useState<SsQuarterlySummary[]>(
    initial.quarterlies
  );
  const [track, setTrack] = useState<SsTrackId>(initial.track);
  const [quarterlyData, setQuarterlyData] = useState<SsQuarterlyDetail | null>(
    initial.quarterlyData
  );
  const [lessonData, setLessonData] = useState<SsLessonDetail | null>(
    initial.lessonData
  );
  const [dayData, setDayData] = useState<SsDayRead | null>(initial.dayData);

  const [loadingQuarterlies, setLoadingQuarterlies] = useState(
    initial.quarterlies.length === 0
  );
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [loadingDay, setLoadingDay] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [completed, setCompleted] = useState<Record<string, string>>({});
  const [fontSize, setFontSize] = useState<FontSize>("md");
  const [serifMode, setSerifMode] = useState(true);
  const [verseModal, setVerseModal] = useState<VerseModalState | null>(null);

  // Hydrate saved preferences & completed days
  useEffect(() => {
    try {
      const savedCompleted = window.localStorage.getItem(STORAGE_COMPLETED_KEY);
      if (savedCompleted) setCompleted(JSON.parse(savedCompleted));
      const savedPrefs = window.localStorage.getItem(STORAGE_PREFS_KEY);
      if (savedPrefs) {
        const parsed = JSON.parse(savedPrefs);
        if (FONT_SIZES.includes(parsed.size)) setFontSize(parsed.size);
        if (typeof parsed.serif === "boolean") setSerifMode(parsed.serif);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistPrefs = (nextSize: FontSize, nextSerif: boolean) => {
    setFontSize(nextSize);
    setSerifMode(nextSerif);
    try {
      window.localStorage.setItem(
        STORAGE_PREFS_KEY,
        JSON.stringify({ size: nextSize, serif: nextSerif })
      );
    } catch {
      // Ignore storage errors
    }
  };

  const loadDay = useCallback(
    async (qId: string, lId: string, dId: string) => {
      setLoadingDay(true);
      setError(null);
      try {
        const res = await fetch(
          `${SS_API_BASE}/en/quarterlies/${encodeURIComponent(qId)}/lessons/${encodeURIComponent(lId)}/days/${encodeURIComponent(dId)}/read/index.json`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: SsDayRead = await res.json();
        setDayData(data);
      } catch {
        setDayData(null);
        setError("Could not load this daily reading. Try refreshing or open sabbath.school directly.");
      } finally {
        setLoadingDay(false);
      }
    },
    []
  );

  const loadLesson = useCallback(
    async (qId: string, lId: string) => {
      setLoadingDay(true);
      setError(null);
      try {
        const res = await fetch(
          `${SS_API_BASE}/en/quarterlies/${encodeURIComponent(qId)}/lessons/${encodeURIComponent(lId)}/index.json`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: SsLessonDetail = await res.json();
        setLessonData(data);
        const targetDay = pickActiveDay(data.days || []);
        if (targetDay) {
          await loadDay(qId, lId, targetDay.id);
        } else {
          setDayData(null);
          setLoadingDay(false);
        }
      } catch {
        setLoadingDay(false);
        setError("Could not load this lesson. Try refreshing or open sabbath.school directly.");
      }
    },
    [loadDay]
  );

  const loadQuarterly = useCallback(
    async (qId: string) => {
      setLoadingLesson(true);
      setError(null);
      try {
        const res = await fetch(
          `${SS_API_BASE}/en/quarterlies/${encodeURIComponent(qId)}/index.json`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: SsQuarterlyDetail = await res.json();
        setQuarterlyData(data);
        setLoadingLesson(false);
        const targetLesson = pickActiveLesson(data.lessons || []);
        if (targetLesson) {
          await loadLesson(qId, targetLesson.id);
        }
      } catch {
        setLoadingLesson(false);
        setError("Could not load this quarterly from sabbath.school.");
      }
    },
    [loadLesson]
  );

  const loadAllQuarterlies = useCallback(
    async (desiredTrack: SsTrackId) => {
      setLoadingQuarterlies(true);
      setError(null);
      try {
        const res = await fetch(`${SS_API_BASE}/en/quarterlies/index.json`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: SsQuarterlySummary[] = await res.json();
        const compact = data.slice(0, 80);
        setQuarterlies(compact);
        setLoadingQuarterlies(false);

        const list = filterQuarterliesByTrack(compact, desiredTrack);
        const chosen = pickActiveQuarterly(list.length ? list : compact);
        if (chosen) {
          await loadQuarterly(chosen.id);
        }
      } catch {
        setLoadingQuarterlies(false);
        setError("Unable to stream live Sabbath School lessons right now. You can open sabbath.school directly below.");
      }
    },
    [loadQuarterly]
  );

  // Client fallback if server snapshot was empty
  useEffect(() => {
    if (initial.quarterlies.length === 0) {
      loadAllQuarterlies(track);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close verse modal on Escape
  useEffect(() => {
    if (!verseModal) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVerseModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [verseModal]);

  const trackQuarterlies = useMemo(
    () => filterQuarterliesByTrack(quarterlies, track).slice(0, 16),
    [quarterlies, track]
  );

  const handleSelectTrack = async (nextTrack: SsTrackId) => {
    setTrack(nextTrack);
    const list = filterQuarterliesByTrack(quarterlies, nextTrack);
    const chosen = pickActiveQuarterly(list);
    if (chosen) {
      await loadQuarterly(chosen.id);
    }
  };

  const quarterly = quarterlyData?.quarterly ?? null;
  const lessons = quarterlyData?.lessons ?? [];
  const lesson = lessonData?.lesson ?? null;
  const days = lessonData?.days ?? [];
  const pdfs = lessonData?.pdfs ?? [];
  const now = useMemo(() => new Date(), []);

  const selectedQId = quarterly?.id ?? "";
  const selectedLId = lesson?.id ?? "";
  const selectedDId = dayData?.id ?? "";
  const currentDayIdx = days.findIndex((d) => d.id === selectedDId);
  const dayKey = dayData
    ? dayData.index || `${selectedQId}-${selectedLId}-${selectedDId}`
    : "";
  const isDayRead = Boolean(dayKey && completed[dayKey]);

  const completedInWeek = days.filter((d) =>
    Boolean(completed[d.index || `${selectedQId}-${selectedLId}-${d.id}`])
  ).length;

  const toggleDayRead = () => {
    if (!dayKey) return;
    setCompleted((prev) => {
      const next = { ...prev };
      if (next[dayKey]) {
        delete next[dayKey];
        showToast("Removed reading check for this day.", "amber");
      } else {
        next[dayKey] = new Date().toISOString();
        showToast("Day marked as read. Keep growing in the Word.", "success");
      }
      try {
        window.localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const sanitizedDayHtml = useMemo(
    () => sanitizeLessonHtml(dayData?.content || ""),
    [dayData?.content]
  );

  const handleProseClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    const verseEl = target?.closest("a.verse[verse]") as HTMLElement | null;
    if (!verseEl) return;
    e.preventDefault();
    const verseAttr = verseEl.getAttribute("verse") || "";
    const refs = verseAttr
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
    setVerseModal({
      label: verseEl.textContent?.trim() || "Scripture Reference",
      refs,
      versionIdx: 0,
    });
  };

  const handleProseKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const target = e.target as HTMLElement | null;
    const verseEl = target?.closest("a.verse[verse]") as HTMLElement | null;
    if (!verseEl) return;
    e.preventDefault();
    const verseAttr = verseEl.getAttribute("verse") || "";
    const refs = verseAttr
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
    setVerseModal({
      label: verseEl.textContent?.trim() || "Scripture Reference",
      refs,
      versionIdx: 0,
    });
  };

  const ssExternalUrl = quarterly
    ? `${SS_WEB_BASE}/en/${encodeURIComponent(quarterly.id)}${selectedLId ? `/${encodeURIComponent(selectedLId)}` : ""}${selectedDId ? `/${encodeURIComponent(selectedDId)}` : ""}`
    : SS_WEB_BASE;

  const sizeIdx = FONT_SIZES.indexOf(fontSize);

  const bibles = dayData?.bible ?? [];
  const activeBible = verseModal
    ? bibles[Math.min(verseModal.versionIdx, Math.max(0, bibles.length - 1))]
    : null;

  return (
    <div className="animate-fade-up flex flex-col gap-10">
      {/* Page Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-copper">
            Live from sabbath.school
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.5rem]">
            Sabbath School Weekly Lessons
          </h1>
          <p className="max-w-[58ch] text-sm leading-relaxed text-[#466070]">
            Study the official Seventh-day Adventist weekly Bible study guide
            every day. Switch between InVerse for Young Adults and Standard
            Adult editions, and select any scripture link to read verses inline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadAllQuarterlies(track)}
            className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <a
            href={ssExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
          >
            <span>Open on sabbath.school</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* Edition Switcher + Quarter Selector */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Study Guide Edition"
        >
          {SS_TRACKS.map((t) => {
            const active = track === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTrack(t.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-ink text-white"
                    : "bg-white text-[#466070] shadow-sm hover:bg-well hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {trackQuarterlies.length > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="ss-quarter-select"
              className="text-xs font-semibold text-[#546E7E]"
            >
              Quarter
            </label>
            <select
              id="ss-quarter-select"
              value={selectedQId}
              onChange={(e) => loadQuarterly(e.target.value)}
              className="max-w-full rounded-lg border border-hairline bg-white px-3 py-2 text-xs font-semibold text-ink focus:border-ink focus:outline-none"
            >
              {trackQuarterlies.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.human_date || q.id}: {q.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Error / Offline State */}
      {error && (
        <div className="editorial-card flex flex-col items-center gap-4 p-8 text-center">
          <p className="max-w-md text-sm text-[#466070]">{error}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => loadAllQuarterlies(track)}
              className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </button>
            <a
              href={SS_WEB_BASE}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <span>Visit sabbath.school</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Initial Loading State */}
      {loadingQuarterlies && !quarterly && !error && (
        <div className="editorial-card space-y-3 p-8">
          <p className="text-sm text-[#466070]">
            Loading live Sabbath School quarterlies...
          </p>
          <div className="h-4 w-2/5 animate-pulse rounded bg-well" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-well" />
          <div className="h-4 w-3/5 animate-pulse rounded bg-well" />
        </div>
      )}

      {/* Quarterly Overview Spread */}
      {quarterly && (
        <section className="editorial-card flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:p-7">
          {quarterly.cover && (
            <div className="h-44 w-32 shrink-0 overflow-hidden rounded-lg bg-well shadow-md">
              <img
                src={quarterly.cover}
                alt={`${quarterly.title} cover`}
                className="h-full w-full object-cover"
              />
            </div>
          )}
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-semibold text-copper">
                {quarterly.quarterly_group?.name || "Sabbath School"}
              </span>
              <span className="text-[#546E7E]">{quarterly.human_date}</span>
              {days.length > 0 && (
                <span className="rounded-full bg-paper px-2.5 py-0.5 font-semibold text-ink tabular-nums">
                  {completedInWeek}/{days.length} days read this week
                </span>
              )}
            </div>
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.8rem]">
              {quarterly.title}
            </h2>
            {quarterly.description && (
              <p className="line-clamp-3 max-w-[68ch] text-sm leading-relaxed text-[#466070]">
                {quarterly.description}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Main Two-Column Study Layout */}
      {quarterly && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start">
          {/* Weekly Lessons Ledger */}
          <aside className="space-y-3 lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-hairline pb-2.5">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wide text-[#546E7E]">
                Weekly Lessons ({lessons.length})
              </h3>
            </div>

            <div className="max-h-[26rem] divide-y divide-hairline overflow-y-auto pr-1 lg:max-h-[42rem]">
              {lessons.map((les) => {
                const active = les.id === selectedLId;
                const isCurrentWeek = isDateInRange(
                  now,
                  les.start_date,
                  les.end_date
                );
                return (
                  <button
                    key={les.id}
                    type="button"
                    onClick={() => loadLesson(selectedQId, les.id)}
                    className={`flex w-full items-start gap-3 px-2.5 py-3 text-left transition ${
                      active
                        ? "rounded-lg bg-white shadow-sm"
                        : "hover:bg-white/60"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums ${
                        active
                          ? "bg-ink text-white"
                          : "bg-well text-[#466070]"
                      }`}
                    >
                      {les.id}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[13.5px] leading-snug ${
                          active
                            ? "font-semibold text-ink"
                            : "font-medium text-[#2C4656]"
                        }`}
                      >
                        {les.title}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] tabular-nums text-[#546E7E]">
                        <span>
                          {les.start_date} to {les.end_date}
                        </span>
                        {isCurrentWeek && (
                          <span className="font-semibold text-copper">
                            This Week
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Daily Reading Card */}
          <section className="editorial-card overflow-hidden">
            {/* Lesson Header + Daily Tabs */}
            <div className="space-y-4 border-b border-hairline bg-white p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tabular-nums text-copper">
                    Lesson {selectedLId}
                    {lesson?.start_date
                      ? ` (${lesson.start_date} to ${lesson.end_date})`
                      : ""}
                  </p>
                  <h2 className="font-heading mt-1 text-2xl font-semibold tracking-[-0.015em] text-ink">
                    {lesson?.title || "Select a Lesson"}
                  </h2>
                </div>

                {pdfs.length > 0 && (
                  <a
                    href={pdfs[0].src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
                  >
                    <Download className="h-3.5 w-3.5 text-copper" />
                    <span>Lesson PDF</span>
                  </a>
                )}
              </div>

              {days.length > 0 && (
                <div
                  className="flex gap-2 overflow-x-auto pb-1"
                  role="tablist"
                  aria-label="Daily Readings"
                >
                  {days.map((d, idx) => {
                    const active = d.id === selectedDId;
                    const dKey =
                      d.index || `${selectedQId}-${selectedLId}-${d.id}`;
                    const done = Boolean(completed[dKey]);
                    const label = DAY_NAMES[idx] || `Day ${idx + 1}`;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => loadDay(selectedQId, selectedLId, d.id)}
                        className={`flex shrink-0 flex-col items-start rounded-lg border px-3 py-2 text-left transition ${
                          active
                            ? "border-ink bg-ink text-white"
                            : "border-hairline bg-paper/60 text-ink hover:bg-well"
                        }`}
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide ${
                            active ? "text-white/80" : "text-[#546E7E]"
                          }`}
                        >
                          <span>{label}</span>
                          {done && (
                            <span
                              className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"
                              title="Read"
                            />
                          )}
                        </span>
                        <span className="mt-0.5 max-w-[10.5rem] truncate text-xs font-semibold">
                          {d.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Reading Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-hairline bg-paper/65 px-5 py-3 sm:px-7">
              <div className="flex flex-wrap items-center gap-2.5">
                {dayKey && (
                  <button
                    type="button"
                    onClick={toggleDayRead}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                      isDayRead
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-hairline bg-white text-ink hover:border-ink"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{isDayRead ? "Completed" : "Mark Day Read"}</span>
                  </button>
                )}
                <span className="text-xs text-[#546E7E]">
                  Select any highlighted scripture link to read the passage inline.
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={sizeIdx <= 0}
                  onClick={() =>
                    persistPrefs(FONT_SIZES[Math.max(0, sizeIdx - 1)], serifMode)
                  }
                  aria-label="Decrease text size"
                  className="inline-flex h-8 items-center rounded-lg border border-hairline bg-white px-2.5 text-xs font-semibold text-ink transition hover:border-ink disabled:opacity-40"
                >
                  A-
                </button>
                <button
                  type="button"
                  disabled={sizeIdx >= FONT_SIZES.length - 1}
                  onClick={() =>
                    persistPrefs(
                      FONT_SIZES[Math.min(FONT_SIZES.length - 1, sizeIdx + 1)],
                      serifMode
                    )
                  }
                  aria-label="Increase text size"
                  className="inline-flex h-8 items-center rounded-lg border border-hairline bg-white px-2.5 text-xs font-semibold text-ink transition hover:border-ink disabled:opacity-40"
                >
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => persistPrefs(fontSize, !serifMode)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                    serifMode
                      ? "border-ink bg-ink text-white"
                      : "border-hairline bg-white text-ink hover:border-ink"
                  }`}
                >
                  <Type className="h-3.5 w-3.5" />
                  <span>{serifMode ? "Serif" : "Sans"}</span>
                </button>
              </div>
            </div>

            {/* Lesson Reading Prose */}
            <div className="p-5 sm:p-8">
              {loadingLesson || loadingDay ? (
                <div className="mx-auto max-w-[44rem] space-y-3 py-4">
                  <div className="h-5 w-1/2 animate-pulse rounded bg-well" />
                  <div className="h-4 w-full animate-pulse rounded bg-well" />
                  <div className="h-4 w-11/12 animate-pulse rounded bg-well" />
                  <div className="h-4 w-4/5 animate-pulse rounded bg-well" />
                </div>
              ) : dayData ? (
                <article
                  onClick={handleProseClick}
                  onKeyDown={handleProseKeyDown}
                  className={`reading-prose mx-auto max-w-[44rem] ${SIZE_CLASSES[fontSize]} ${
                    serifMode ? "prose-serif" : ""
                  }`}
                >
                  <div className="mb-6 border-b border-hairline pb-4">
                    <p className="font-sans text-xs font-semibold tabular-nums text-copper">
                      {dayData.date}
                    </p>
                    <h2 className="mt-1 !my-0 font-heading text-2xl font-semibold text-ink sm:text-[1.75rem]">
                      {dayData.title}
                    </h2>
                  </div>

                  <div
                    dangerouslySetInnerHTML={{ __html: sanitizedDayHtml }}
                  />
                </article>
              ) : (
                <p className="py-10 text-center text-sm text-[#546E7E]">
                  Select a weekly lesson and day above to begin reading.
                </p>
              )}
            </div>

            {/* Previous / Next Day Footer */}
            {days.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-paper/65 px-5 py-4 sm:px-7">
                <button
                  type="button"
                  disabled={currentDayIdx <= 0}
                  onClick={() =>
                    currentDayIdx > 0 &&
                    loadDay(selectedQId, selectedLId, days[currentDayIdx - 1].id)
                  }
                  className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous Day</span>
                </button>
                <span className="text-xs font-semibold tabular-nums text-[#546E7E]">
                  Day {currentDayIdx >= 0 ? currentDayIdx + 1 : 1} of{" "}
                  {days.length}
                </span>
                <button
                  type="button"
                  disabled={currentDayIdx < 0 || currentDayIdx >= days.length - 1}
                  onClick={() =>
                    currentDayIdx >= 0 &&
                    currentDayIdx < days.length - 1 &&
                    loadDay(selectedQId, selectedLId, days[currentDayIdx + 1].id)
                  }
                  className="btn-ink inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold disabled:pointer-events-none disabled:opacity-40"
                >
                  <span>Next Day</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Scripture Reference Modal (Portaled to body so it sits cleanly above the sticky navbar) */}
      {verseModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[140] flex items-end justify-center bg-[#091822]/55 p-2 backdrop-blur-sm sm:items-center sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ss-verse-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setVerseModal(null);
            }}
          >
            <div className="animate-fade-up flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-hairline bg-paper px-5 py-4">
                <div>
                  <span className="text-xs font-semibold text-copper">
                    Scripture Reference
                  </span>
                  <h2
                    id="ss-verse-modal-title"
                    className="font-heading mt-0.5 text-xl font-semibold text-ink"
                  >
                    {verseModal.label}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setVerseModal(null)}
                  aria-label="Close scripture viewer"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#466070] transition hover:bg-well hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 overflow-y-auto p-5">
                {bibles.length > 1 && (
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="tablist"
                    aria-label="Bible Translations"
                  >
                    {bibles.map((b, idx) => (
                      <button
                        key={`${b.name}-${idx}`}
                        type="button"
                        onClick={() =>
                          setVerseModal((prev) =>
                            prev ? { ...prev, versionIdx: idx } : null
                          )
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          idx === verseModal.versionIdx
                            ? "bg-ink text-white"
                            : "bg-paper text-[#466070] hover:bg-well hover:text-ink"
                        }`}
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="verse-prose rounded-xl border border-hairline bg-paper/50 p-5 text-[15px]">
                  {activeBible && activeBible.verses ? (
                    (() => {
                      const matched = verseModal.refs
                        .map((ref) => activeBible.verses[ref])
                        .filter(Boolean)
                        .map((html) => sanitizeLessonHtml(html));
                      if (!matched.length) {
                        return (
                          <p className="text-sm text-[#466070]">
                            This verse text was not bundled in this translation.
                            Try switching translations above.
                          </p>
                        );
                      }
                      return (
                        <div
                          dangerouslySetInnerHTML={{
                            __html: matched.join(
                              '<hr class="my-4 border-hairline" />'
                            ),
                          }}
                        />
                      );
                    })()
                  ) : (
                    <p className="text-sm text-[#466070]">
                      Scripture text is not available for this reading.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
