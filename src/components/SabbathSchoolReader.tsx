"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  MessageSquare,
  Moon,
  RefreshCw,
  Reply,
  Send,
  Sparkles,
  Sun,
  Type,
  X,
} from "lucide-react";
import {
  SS_API_BASE,
  SS_TRACKS,
  SS_WEB_BASE,
  filterQuarterliesByTrack,
  formatSabbathSchoolDayTitle,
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
import { recordReadingActivity } from "@/lib/readingStreak";
import type { CommunityPost } from "@/lib/storage";
import { LofiToolbarButton } from "./ChristianLofiProvider";
import { LofiBibleReaderArt } from "./LofiBibleReaderArt";
import { ReadingStreakBadge } from "./ReadingStreakBadge";
import { SabbathCountdownStrip } from "./SabbathCountdownStrip";
import { useUI } from "./ToastProvider";

const STORAGE_COMPLETED_KEY = "ya_ss_completed_v1";
const STORAGE_PREFS_KEY = "ya_reader_prefs_v1";
const FONT_SIZES = ["sm", "md", "lg", "xl"] as const;
type FontSize = (typeof FONT_SIZES)[number];

const SIZE_CLASSES: Record<FontSize, string> = {
  sm: "text-[15.5px]",
  md: "text-[17px]",
  lg: "text-[19px]",
  xl: "text-[21px]",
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

function cleanLessonContent(rawHtml: string): {
  html: string;
  questions: string[];
} {
  if (!rawHtml) return { html: "", questions: [] };

  // Pure deterministic cleanup (identical on SSR and client -> zero React hydration mismatch!)
  let cleaned = rawHtml
    // Strip leaked Adventech JSON metadata blocks like {"style": {"text": {"size": "sm"}}} (all nested braces!)
    .replace(/\{(?:&quot;|")style(?:&quot;|")\s*:\s*\{[\s\S]*?\}\}+\s*/gi, "")
    // Strip any dangerous tags defensively
    .replace(/<(script|style|iframe|object|embed|form|input|button)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(input|iframe|object|embed)\b[^>]*\/?>/gi, "")
    // Strip inline event handlers
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Normalize weird Adventech camelCase tokens like inTro / inGest
  cleaned = cleaned.replace(
    /\bin(Tro|Gest|Terpret|Spect|Vite|Sight|Quire|Focus)\b/g,
    (m) => formatSabbathSchoolDayTitle(m)
  );

  // Extract <p><code>Question...</code></p> reflection prompts and style them as clean editorial callouts
  const extractedQuestions: string[] = [];
  cleaned = cleaned.replace(
    /<p>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/p>/gi,
    (_full, inner: string) => {
      const plain = inner
        .replace(/<[^>]+>/g, "")
        .replace(/&rsquo;/g, "’")
        .replace(/&lsquo;/g, "‘")
        .replace(/&ldquo;/g, "“")
        .replace(/&rdquo;/g, "”")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim();
      if (plain.length > 8) {
        extractedQuestions.push(plain);
      }
      return `<div class="ss-question-callout">${inner}</div>`;
    }
  );

  // Fallback: extract numbered reflection questions from <li> if no <code> prompts exist
  if (extractedQuestions.length === 0) {
    const liMatches = cleaned.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi);
    for (const m of liMatches) {
      const plain = m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      if (plain.includes("?") && plain.length > 15 && extractedQuestions.length < 5) {
        extractedQuestions.push(plain.slice(0, 140));
      }
    }
  }

  // Make inline Bible verse links keyboard-accessible without mutating URL hash
  cleaned = cleaned.replace(
    /<a\b([^>]*class="[^"]*\bverse\b[^"]*"[^>]*verse="[^"]+"[^>]*)>/gi,
    (_m, attrs: string) => {
      const noHref = attrs.replace(/\shref\s*=\s*(?:"[^"]*"|'[^']*')/gi, "");
      return `<a${noHref} role="button" tabindex="0" title="Read Bible passage">`;
    }
  );

  // Remove empty paragraphs left over after stripping metadata
  cleaned = cleaned.replace(/<p>\s*<\/p>/gi, "");

  return { html: cleaned, questions: extractedQuestions };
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
  const [nightMode, setNightMode] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem("ya_reader_theme_v1") === "dark") {
        setNightMode(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleNightMode = () => {
    setNightMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("ya_reader_theme_v1", next ? "dark" : "paper");
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [verseModal, setVerseModal] = useState<VerseModalState | null>(null);

  // Interactive "Questions to Explore" community answers state
  const [reflections, setReflections] = useState<CommunityPost[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<string>("");
  const [answerAuthor, setAnswerAuthor] = useState("");
  const [answerBody, setAnswerBody] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);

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

  const loadDay = useCallback(async (qId: string, lId: string, dId: string) => {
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
      setError(
        "Could not load this daily reading. Try refreshing or open Adventech Sabbath School directly."
      );
    } finally {
      setLoadingDay(false);
    }
  }, []);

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
        setError("Could not load this lesson right now.");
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
        setError("Could not load this quarterly from Sabbath School.");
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
        setError(
          "Unable to stream live Sabbath School lessons right now. You can open the official Sabbath School site directly below."
        );
      }
    },
    [loadQuarterly]
  );

  useEffect(() => {
    if (initial.quarterlies.length === 0) {
      void loadAllQuarterlies(track);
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
  const lessonContextId =
    selectedQId && selectedLId ? `${selectedQId}-L${selectedLId}` : "";

  // Clean HTML + extract exploration questions
  const { html: sanitizedDayHtml, questions: extractedQuestions } = useMemo(
    () => cleanLessonContent(dayData?.content || ""),
    [dayData?.content]
  );

  // Sync default selected question whenever day changes
  useEffect(() => {
    setSelectedQuestion(extractedQuestions[0] || "");
  }, [extractedQuestions]);

  // Load shared community reflections for the active lesson
  useEffect(() => {
    if (!lessonContextId) return;
    let active = true;
    fetch(
      `/api/community?kind=ss-reflection&contextId=${encodeURIComponent(lessonContextId)}`
    )
      .then((r) => (r.ok ? r.json() : { posts: [] }))
      .then((data: { posts?: CommunityPost[] }) => {
        if (active) setReflections(data.posts || []);
      })
      .catch(() => {
        if (active) setReflections([]);
      });
    return () => {
      active = false;
    };
  }, [lessonContextId]);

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
        const { state: streakState, incrementedToday } = recordReadingActivity();
        showToast(
          incrementedToday && streakState.streak > 1
            ? `Day marked read! ${streakState.streak}-day reading streak going strong.`
            : "Day marked as read. Keep growing in the Word.",
          "success"
        );
      }
      try {
        window.localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  async function handleSubmitReflection(e: FormEvent) {
    e.preventDefault();
    if (!lessonContextId || answerBody.trim().length < 2 || submittingAnswer)
      return;
    setSubmittingAnswer(true);
    try {
      const dayTitleClean = formatSabbathSchoolDayTitle(dayData?.title);
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "ss-reflection",
          contextId: lessonContextId,
          contextLabel: `${lesson?.title || "Sabbath School"} (${dayTitleClean || "Lesson"})`,
          promptQuestion: selectedQuestion || null,
          authorName: answerAuthor.trim() || null,
          body: answerBody.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not share your answer.", "amber");
        return;
      }
      setReflections((prev) => [data.post as CommunityPost, ...prev]);
      setAnswerBody("");
      showToast("Your answer was shared to the Community Board!", "success");
    } catch {
      showToast("Network error while sharing your answer.", "amber");
    } finally {
      setSubmittingAnswer(false);
    }
  }

  async function handleReplyReflection(e: FormEvent, parentId: string) {
    e.preventDefault();
    if (replyBody.trim().length < 2 || replying) return;
    setReplying(true);
    try {
      const res = await fetch(
        `/api/community/${encodeURIComponent(parentId)}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: null,
            body: replyBody.trim(),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not reply.", "amber");
        return;
      }
      setReflections((prev) =>
        prev.map((p) =>
          p.id === parentId ? { ...p, replies: [...p.replies, data.reply] } : p
        )
      );
      setReplyBody("");
      setReplyOpenId(null);
      showToast("Reply added!", "success");
    } catch {
      showToast("Network error while replying.", "amber");
    } finally {
      setReplying(false);
    }
  }

  const openVerseFromEl = (el: HTMLElement | null) => {
    const verseEl = el?.closest("a.verse[verse]") as HTMLElement | null;
    if (!verseEl) return false;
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
    return true;
  };

  // Verified working Adventech web URL (HTTP 200!)
  const ssExternalUrl =
    quarterly && selectedLId && selectedDId
      ? `${SS_WEB_BASE}/en/${encodeURIComponent(quarterly.id)}/${encodeURIComponent(selectedLId)}/${encodeURIComponent(selectedDId)}`
      : `${SS_WEB_BASE}/en`;

  const sizeIdx = FONT_SIZES.indexOf(fontSize);
  const bibles = dayData?.bible ?? [];
  const activeBible = verseModal
    ? bibles[Math.min(verseModal.versionIdx, Math.max(0, bibles.length - 1))]
    : null;
  const activeTrackObj = SS_TRACKS.find((t) => t.id === track) ?? SS_TRACKS[0];

  // Official non-AI lesson artwork from Adventech (woven directly inside the reading prose!)
  const lessonArtworkSrc = lesson?.cover || quarterly?.cover || null;

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Dark Sanctuary Study Desk Header */}
      <section className="w-full bg-[#0A0B0E] pb-10 pt-28 text-white sm:pb-12 sm:pt-36">
        <div className="mx-auto max-w-[1360px] space-y-8 px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex items-start gap-5">
              {quarterly?.cover && (
                <img
                  src={quarterly.cover}
                  alt={quarterly.title}
                  className="hidden h-28 w-20 shrink-0 object-cover ring-1 ring-white/20 sm:block"
                />
              )}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
                  Weekly SDA Bible Study Guide · {activeTrackObj.label}
                </p>
                <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-6xl">
                  Sabbath School
                </h1>
                <p className="max-w-[58ch] text-sm leading-relaxed text-white/70">
                  Read this week&apos;s daily lesson, tap any Bible verse to
                  read it inline, and share your anonymous reflections to the
                  Community Q&amp;A Board.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <SabbathCountdownStrip variant="pill" />
                  <ReadingStreakBadge variant="dark" />
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-4 lg:items-end">
              <div className="hidden w-[280px] xl:block">
                <LofiBibleReaderArt />
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/community"
                  className="inline-flex h-10 items-center gap-2 border border-white/25 bg-white/5 px-4 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#B8281E]" />
                  <span>Community Answers</span>
                </Link>
                <a
                  href={ssExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-copper inline-flex h-10 items-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em]"
                >
                  <span>Official Site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Underlined Edition Tabs + Quarter Selector on Dark Stage */}
          <div className="flex flex-col gap-4 border-t border-white/15 pt-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="no-scrollbar flex items-center gap-6 overflow-x-auto"
              role="tablist"
              aria-label="Choose Study Guide Edition"
            >
              {SS_TRACKS.map((t) => {
                const active = track === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    title={t.subtitle}
                    onClick={() => void handleSelectTrack(t.id)}
                    className={`relative shrink-0 whitespace-nowrap pb-2 text-left transition ${
                      active
                        ? "text-white"
                        : "text-white/55 hover:text-white/90"
                    }`}
                  >
                    <span className="block text-xs font-bold uppercase tracking-[0.12em]">
                      {t.label}
                    </span>
                    <span className="block text-[10.5px] text-white/45">
                      {t.subtitle}
                    </span>
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#B8281E]" />
                    )}
                  </button>
                );
              })}
            </div>

            {trackQuarterlies.length > 0 && (
              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="ss-quarter-select"
                  className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/55"
                >
                  Quarter
                </label>
                <select
                  id="ss-quarter-select"
                  value={selectedQId}
                  onChange={(e) => void loadQuarterly(e.target.value)}
                  className="max-w-full border border-white/20 bg-[#141720] px-3 py-2 text-xs font-semibold text-white focus:border-[#B8281E] focus:outline-none"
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
        </div>
      </section>

      {/* Warm Alabaster Study Studio */}
      <div className="w-full bg-[#F6F2EB] py-10 sm:py-14">
        <div className="mx-auto max-w-[1360px] space-y-8 px-5 sm:px-8">

      {/* Error State */}
      {error && (
        <div className="editorial-card flex flex-col items-center gap-4 p-8 text-center">
          <p className="max-w-md text-sm text-[#466070]">{error}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadAllQuarterlies(track)}
              className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </button>
            <a
              href={`${SS_WEB_BASE}/en`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <span>Open Official Sabbath School</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loadingQuarterlies && !quarterly && !error && (
        <div className="editorial-card space-y-3 p-8">
          <p className="text-sm text-[#466070]">
            Loading this week&apos;s Sabbath School lessons...
          </p>
          <div className="h-4 w-2/5 animate-pulse rounded bg-well" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-well" />
          <div className="h-4 w-3/5 animate-pulse rounded bg-well" />
        </div>
      )}

      {/* Main Two-Column Study Layout (Quarterly art woven into the lesson flow!) */}
      {quarterly && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:items-start">
          {/* Weekly Lessons Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-28">
            {/* Compact Quarter Identity Strip */}
            <div className="editorial-card flex items-center gap-3.5 p-3.5">
              {quarterly.cover && (
                <img
                  src={quarterly.cover}
                  alt={quarterly.title}
                  className="h-16 w-12 shrink-0 rounded-md object-cover shadow-sm"
                />
              )}
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-copper">
                  {activeTrackObj.label}
                </p>
                <p className="font-heading truncate text-sm font-semibold text-ink">
                  {quarterly.title}
                </p>
                <p className="text-[11px] tabular-nums text-[#546E7E]">
                  {quarterly.human_date}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-hairline pb-2">
                <h2 className="font-sans text-xs font-semibold uppercase tracking-wide text-[#546E7E]">
                  Weekly Lessons ({lessons.length})
                </h2>
                {days.length > 0 && (
                  <span className="text-[11px] font-semibold tabular-nums text-emerald-700">
                    {completedInWeek}/{days.length} read
                  </span>
                )}
              </div>

              <div className="max-h-[24rem] divide-y divide-hairline overflow-y-auto pr-1 lg:max-h-[38rem]">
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
                      onClick={() => void loadLesson(selectedQId, les.id)}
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
            </div>
          </aside>

          {/* Daily Reading Card */}
          <div className="space-y-6">
            <section className="editorial-card overflow-hidden">
              {/* Lesson Header + Clean Day Tabs */}
              <div className="space-y-4 border-b border-hairline bg-white p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold tabular-nums text-copper">
                      Lesson {selectedLId}
                      {lesson?.start_date
                        ? ` (${lesson.start_date} to ${lesson.end_date})`
                        : ""}
                    </p>
                    <h2 className="font-heading mt-1 text-2xl font-semibold tracking-[-0.015em] text-ink sm:text-[1.85rem]">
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
                      const dayLabel = DAY_NAMES[idx] || `Day ${idx + 1}`;
                      const cleanTitle = formatSabbathSchoolDayTitle(d.title);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() =>
                            void loadDay(selectedQId, selectedLId, d.id)
                          }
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
                            <span>{dayLabel}</span>
                            {done && (
                              <span
                                className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"
                                title="Read"
                              />
                            )}
                          </span>
                          <span className="mt-0.5 max-w-[11.5rem] truncate text-xs font-semibold">
                            {cleanTitle}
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
                    Tap any copper Bible verse to read it inline.
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={sizeIdx <= 0}
                    onClick={() =>
                      persistPrefs(
                        FONT_SIZES[Math.max(0, sizeIdx - 1)],
                        serifMode
                      )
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
                  <button
                    type="button"
                    onClick={toggleNightMode}
                    aria-pressed={nightMode}
                    title={nightMode ? "Switch to Warm Paper mode" : "Switch to Night reading mode"}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      nightMode
                        ? "border-[#B8281E] bg-[#0A0B0E] text-white"
                        : "border-hairline bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {nightMode ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-[#F2A154]" />
                        <span>Paper</span>
                      </>
                    ) : (
                      <>
                        <Moon className="h-3.5 w-3.5" />
                        <span>Night</span>
                      </>
                    )}
                  </button>
                  <LofiToolbarButton />
                </div>
              </div>

              {/* Lesson Prose with Seamlessly Woven Official Quarterly Artwork */}
              <div
                className={`p-5 transition-colors duration-200 sm:p-8 ${
                  nightMode ? "bg-[#12141B] text-[#E7E4DC]" : "bg-white"
                }`}
              >
                {loadingLesson || loadingDay ? (
                  <div className="mx-auto max-w-[44rem] space-y-3 py-4">
                    <div className="h-5 w-1/2 animate-pulse rounded bg-well" />
                    <div className="h-4 w-full animate-pulse rounded bg-well" />
                    <div className="h-4 w-11/12 animate-pulse rounded bg-well" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-well" />
                  </div>
                ) : dayData ? (
                  <article
                    key={dayData.id}
                    onClick={(e) => {
                      if (openVerseFromEl(e.target as HTMLElement | null)) {
                        e.preventDefault();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        if (openVerseFromEl(e.target as HTMLElement | null)) {
                          e.preventDefault();
                        }
                      }
                    }}
                    className={`animate-pan-content reading-prose mx-auto max-w-[44rem] ${SIZE_CLASSES[fontSize]} ${
                      serifMode ? "prose-serif" : ""
                    } ${nightMode ? "reading-prose-dark" : ""}`}
                  >
                    <div className="mb-6 border-b border-hairline pb-4">
                      <p className="font-sans text-xs font-semibold tabular-nums text-copper">
                        {DAY_NAMES[currentDayIdx] || "Daily Study"}
                        {dayData.date ? ` · ${dayData.date}` : ""}
                      </p>
                      <h2 className="!my-1 font-heading text-2xl font-semibold text-ink sm:text-[1.8rem]">
                        {formatSabbathSchoolDayTitle(dayData.title)}
                      </h2>
                    </div>

                    {/* Seamless Magazine-Style Floating Official Quarterly Illustration */}
                    {lessonArtworkSrc && (
                      <figure className="not-prose float-left mb-4 mr-5 w-36 overflow-hidden rounded-xl border border-hairline bg-paper shadow-md sm:w-48">
                        <img
                          src={lessonArtworkSrc}
                          alt={lesson?.title || quarterly.title}
                          className="aspect-[4/5] w-full object-cover"
                        />
                        <figcaption className="px-2.5 py-2 font-sans text-[11px] font-medium leading-tight text-[#466070]">
                          {lesson?.title || quarterly.title}
                        </figcaption>
                      </figure>
                    )}

                    <div
                      dangerouslySetInnerHTML={{ __html: sanitizedDayHtml }}
                    />
                    <div className="clear-both" />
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
                      void loadDay(
                        selectedQId,
                        selectedLId,
                        days[currentDayIdx - 1].id
                      )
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
                    disabled={
                      currentDayIdx < 0 || currentDayIdx >= days.length - 1
                    }
                    onClick={() =>
                      currentDayIdx >= 0 &&
                      currentDayIdx < days.length - 1 &&
                      void loadDay(
                        selectedQId,
                        selectedLId,
                        days[currentDayIdx + 1].id
                      )
                    }
                    className="btn-ink inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold disabled:pointer-events-none disabled:opacity-40"
                  >
                    <span>Next Day</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </section>

            {/* Interactive "Questions to Explore" Answer Box + Community Responses */}
            {dayData && (
              <section className="editorial-card space-y-6 p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-4">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-copper">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Questions to Explore · Share Your Thoughts</span>
                    </p>
                    <h3 className="font-heading mt-1 text-xl font-semibold text-ink">
                      What Did You Take Away From Today&apos;s Study?
                    </h3>
                  </div>
                  <Link
                    href="/community"
                    className="text-xs font-semibold text-ink underline decoration-hairline underline-offset-4 hover:text-copper"
                  >
                    View Full Community Board
                  </Link>
                </div>

                {extractedQuestions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#546E7E]">
                      Pick a question from today&apos;s lesson to answer:
                    </p>
                    <div className="flex flex-col gap-2">
                      {extractedQuestions.map((q, idx) => {
                        const active = selectedQuestion === q;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setSelectedQuestion(q)}
                            className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium leading-relaxed transition ${
                              active
                                ? "border-copper bg-[#FBF0EA] font-semibold text-ink"
                                : "border-hairline bg-paper/65 text-[#3C5565] hover:border-ink"
                            }`}
                          >
                            {q}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={(e) => void handleSubmitReflection(e)}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    maxLength={48}
                    value={answerAuthor}
                    onChange={(e) => setAnswerAuthor(e.target.value)}
                    placeholder="Your first name (leave blank to post anonymously)"
                    className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-2 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none sm:max-w-sm"
                  />
                  <textarea
                    rows={3}
                    required
                    maxLength={320}
                    value={answerBody}
                    onChange={(e) => setAnswerBody(e.target.value)}
                    placeholder="Type your reflection or answer here..."
                    className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#546E7E]">
                      Shared on this lesson and on the Community Answers page so
                      others can read and reply.
                    </span>
                    <button
                      type="submit"
                      disabled={submittingAnswer}
                      className="btn-copper inline-flex h-10 items-center gap-1.5 rounded-lg px-5 text-xs font-semibold disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {submittingAnswer
                          ? "Sharing..."
                          : "Share Answer Anonymously"}
                      </span>
                    </button>
                  </div>
                </form>

                {/* Community Responses for This Lesson */}
                <div className="space-y-3 border-t border-hairline pt-5">
                  <h4 className="font-sans text-xs font-semibold uppercase tracking-wide text-[#546E7E]">
                    How Others Answered This Week ({reflections.length})
                  </h4>
                  {reflections.length === 0 ? (
                    <p className="text-xs text-[#546E7E]">
                      No answers shared for this week&apos;s lesson yet. Be the
                      first to drop a thought above!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reflections.map((post) => (
                        <div
                          key={post.id}
                          className="rounded-xl border border-hairline bg-paper/65 p-4 text-sm"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-[#546E7E]">
                            <span className="font-semibold text-ink">
                              {post.authorName || "Anonymous"}
                            </span>
                            <span className="tabular-nums">
                              {new Date(post.createdAt).toLocaleDateString(
                                undefined,
                                { month: "short", day: "numeric" }
                              )}
                            </span>
                          </div>
                          {post.promptQuestion && (
                            <p className="mt-1.5 text-xs font-semibold text-copper">
                              Q: {post.promptQuestion}
                            </p>
                          )}
                          <p className="mt-1.5 leading-relaxed text-[#1c3545]">
                            {post.body}
                          </p>

                          {post.replies.length > 0 && (
                            <div className="mt-2.5 space-y-1.5 border-l-2 border-hairline pl-3 text-xs">
                              {post.replies.map((r) => (
                                <p key={r.id} className="text-[#3C5565]">
                                  <strong className="text-ink">
                                    {r.authorName || "Anonymous"}:{" "}
                                  </strong>
                                  {r.body}
                                </p>
                              ))}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              setReplyOpenId(
                                replyOpenId === post.id ? null : post.id
                              )
                            }
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-copper hover:underline"
                          >
                            <Reply className="h-3 w-3" />
                            <span>
                              {replyOpenId === post.id ? "Cancel" : "Reply"}
                            </span>
                          </button>

                          {replyOpenId === post.id && (
                            <form
                              onSubmit={(e) =>
                                void handleReplyReflection(e, post.id)
                              }
                              className="mt-2 flex gap-2"
                            >
                              <input
                                type="text"
                                required
                                maxLength={300}
                                value={replyBody}
                                onChange={(e) => setReplyBody(e.target.value)}
                                placeholder="Add a reply..."
                                className="flex-1 rounded-lg border border-hairline bg-white px-3 py-1.5 text-xs text-ink"
                              />
                              <button
                                type="submit"
                                disabled={replying}
                                className="btn-ink rounded-lg px-3 py-1.5 text-xs font-semibold"
                              >
                                Send
                              </button>
                            </form>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      )}
        </div>
      </div>

      {/* Scripture Reference Modal (Portaled to body) */}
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
                        .map((html) => cleanLessonContent(html).html);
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
