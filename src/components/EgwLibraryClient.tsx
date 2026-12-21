"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  List,
  Search,
  Type,
  X,
} from "lucide-react";
import {
  EGW_BOOKS,
  EGW_CATEGORIES,
  type EgwBookData,
  type EgwBookMeta,
  type EgwCategory,
} from "@/data/egw";
import { useUI } from "./ToastProvider";

const STORAGE_PROGRESS_KEY = "ya_egw_progress_v1";
const STORAGE_BOOKMARKS_KEY = "ya_egw_bookmarks_v1";
const STORAGE_PREFS_KEY = "ya_reader_prefs_v1";

const FONT_SIZES = ["sm", "md", "lg", "xl"] as const;
type FontSize = (typeof FONT_SIZES)[number];

const SIZE_CLASSES: Record<FontSize, string> = {
  sm: "text-[15px]",
  md: "text-[16.5px]",
  lg: "text-[18.5px]",
  xl: "text-[20.5px]",
};

interface BookProgress {
  chapterIdx: number;
  chapterTitle: string;
  totalChapters: number;
  updatedAt: number;
}

interface BookBookmark {
  key: string;
  bookId: string;
  bookTitle: string;
  chapterIdx: number;
  chapterTitle: string;
  savedAt: string;
}

function renderHighlightedParagraph(text: string, query: string) {
  const q = query.trim();
  if (q.length < 2) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={idx}>{part}</mark>
    ) : (
      part
    )
  );
}

export function EgwLibraryClient() {
  const { showToast } = useUI();

  const [category, setCategory] = useState<"all" | "local" | EgwCategory>("all");
  const [search, setSearch] = useState("");

  const [progressMap, setProgressMap] = useState<Record<string, BookProgress>>({});
  const [bookmarks, setBookmarks] = useState<BookBookmark[]>([]);
  const [fontSize, setFontSize] = useState<FontSize>("md");
  const [serifMode, setSerifMode] = useState(true);

  // Reader modal state
  const [bookCache, setBookCache] = useState<Record<string, EgwBookData>>({});
  const [readerOpen, setReaderOpen] = useState(false);
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [loadingBook, setLoadingBook] = useState(false);
  const [readerError, setReaderError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inBookQuery, setInBookQuery] = useState("");
  const scrollPaneRef = useRef<HTMLDivElement>(null);

  // Hydrate saved state
  useEffect(() => {
    try {
      const p = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (p) setProgressMap(JSON.parse(p));
      const b = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      if (b) setBookmarks(JSON.parse(b));
      const prefs = window.localStorage.getItem(STORAGE_PREFS_KEY);
      if (prefs) {
        const parsed = JSON.parse(prefs);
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

  const saveProgress = useCallback(
    (bookId: string, idx: number, data: EgwBookData) => {
      const ch = data.chapters[idx];
      if (!ch) return;
      setProgressMap((prev) => {
        const next: Record<string, BookProgress> = {
          ...prev,
          [bookId]: {
            chapterIdx: idx,
            chapterTitle: ch.title,
            totalChapters: data.chapters.length,
            updatedAt: Date.now(),
          },
        };
        try {
          window.localStorage.setItem(
            STORAGE_PROGRESS_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const openBookReader = useCallback(
    async (bookId: string, explicitChapter?: number) => {
      const meta = EGW_BOOKS.find((b) => b.id === bookId && b.hasLocalReader);
      if (!meta || !meta.dataPath) return;

      const savedIdx = progressMap[bookId]?.chapterIdx ?? 0;
      const targetIdx = explicitChapter !== undefined ? explicitChapter : savedIdx;

      setActiveBookId(bookId);
      setChapterIdx(targetIdx);
      setInBookQuery("");
      setReaderError(null);
      setSidebarOpen(typeof window !== "undefined" ? window.innerWidth >= 1024 : true);
      setReaderOpen(true);

      const cached = bookCache[bookId];
      if (cached) {
        const clamped = Math.max(0, Math.min(targetIdx, cached.chapters.length - 1));
        setChapterIdx(clamped);
        saveProgress(bookId, clamped, cached);
        return;
      }

      setLoadingBook(true);
      try {
        const res = await fetch(meta.dataPath);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: EgwBookData = await res.json();
        setBookCache((prev) => ({ ...prev, [bookId]: data }));
        const clamped = Math.max(0, Math.min(targetIdx, data.chapters.length - 1));
        setChapterIdx(clamped);
        saveProgress(bookId, clamped, data);
      } catch {
        setReaderError(
          "Could not load the in-app text for this book. You can still open the original PDF or read on EGW Writings."
        );
      } finally {
        setLoadingBook(false);
      }
    },
    [bookCache, progressMap, saveProgress]
  );

  // Auto-open book if ?book=<id> is in URL (e.g. from Home page)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reqBook = params.get("book");
    if (reqBook && EGW_BOOKS.some((b) => b.id === reqBook && b.hasLocalReader)) {
      openBookReader(reqBook);
    }
    // Run only once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock body scroll and listen for Escape while reader is open
  useEffect(() => {
    if (!readerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setReaderOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [readerOpen]);

  const activeBookMeta: EgwBookMeta | null =
    EGW_BOOKS.find((b) => b.id === activeBookId) ?? null;
  const activeBookData: EgwBookData | null = activeBookId
    ? bookCache[activeBookId] ?? null
    : null;

  const selectChapter = (nextIdx: number) => {
    if (!activeBookData || !activeBookId) return;
    const clamped = Math.max(
      0,
      Math.min(nextIdx, activeBookData.chapters.length - 1)
    );
    setChapterIdx(clamped);
    saveProgress(activeBookId, clamped, activeBookData);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    if (scrollPaneRef.current) {
      scrollPaneRef.current.scrollTop = 0;
    }
  };

  const toggleBookmark = () => {
    if (!activeBookId || !activeBookMeta || !activeBookData) return;
    const ch = activeBookData.chapters[chapterIdx];
    if (!ch) return;
    const key = `${activeBookId}:${chapterIdx}`;
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.key === key);
      const next = exists
        ? prev.filter((b) => b.key !== key)
        : [
            {
              key,
              bookId: activeBookId,
              bookTitle: activeBookMeta.title,
              chapterIdx,
              chapterTitle: ch.title,
              savedAt: new Date().toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              }),
            },
            ...prev,
          ];
      try {
        window.localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      showToast(
        exists ? "Bookmark removed." : `Bookmarked "${ch.title}"`,
        exists ? "amber" : "success"
      );
      return next;
    });
  };

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EGW_BOOKS.filter((book) => {
      if (category === "local" && !book.hasLocalReader) return false;
      if (
        category !== "all" &&
        category !== "local" &&
        book.category !== category
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${book.title} ${book.abbr} ${book.year} ${book.categoryLabel} ${book.description} ${book.tags.join(" ")}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [category, search]);

  const localBooks = filteredBooks.filter((b) => b.hasLocalReader);
  const estateBooks = filteredBooks.filter((b) => !b.hasLocalReader);

  const recentEntry = useMemo(() => {
    const sorted = Object.entries(progressMap).sort(
      (a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0)
    );
    if (!sorted.length) return null;
    const book = EGW_BOOKS.find((b) => b.id === sorted[0][0]);
    return book ? { book, progress: sorted[0][1] } : null;
  }, [progressMap]);

  const egwArchiveSearchUrl = search.trim()
    ? `https://m.egwwritings.org/en/search?query=${encodeURIComponent(search.trim())}`
    : "https://m.egwwritings.org/en";

  const sizeIdx = FONT_SIZES.indexOf(fontSize);
  const currentChapter = activeBookData?.chapters[chapterIdx] ?? null;
  const currentBookmarkKey = activeBookId ? `${activeBookId}:${chapterIdx}` : "";
  const isCurrentBookmarked = bookmarks.some((b) => b.key === currentBookmarkKey);

  const chapterSearchMatches = useMemo(() => {
    if (!activeBookData) return [];
    const q = inBookQuery.trim().toLowerCase();
    return activeBookData.chapters
      .map((ch, idx) => {
        let count = 0;
        if (q.length >= 2) {
          if (ch.title.toLowerCase().includes(q)) count += 1;
          for (const p of ch.paragraphs) {
            if (p.toLowerCase().includes(q)) count += 1;
          }
        }
        return { ch, idx, count };
      })
      .filter((item) => (q.length >= 2 ? item.count > 0 : true));
  }, [activeBookData, inBookQuery]);

  return (
    <div className="animate-fade-up flex flex-col gap-12">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-copper">
            Spirit of Prophecy Collection
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.5rem]">
            Ellen G. White Library
          </h1>
          <p className="max-w-[58ch] text-sm leading-relaxed text-[#466070]">
            Read four complete books from our ministry library directly on this
            site with full chapter search and bookmarks, download original PDFs,
            or explore fourteen additional classics on the official Ellen G.
            White Estate archive.
          </p>
        </div>

        <a
          href={egwArchiveSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
        >
          <span>
            {search.trim()
              ? `Search "${search.trim()}" on EGW Estate`
              : "EGW Estate Full Archive"}
          </span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </header>

      {/* Continue Reading Banner */}
      {recentEntry && (
        <section className="editorial-card flex flex-wrap items-center justify-between gap-4 border-l-4 border-copper p-5">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-copper/10 text-copper">
              <BookMarked className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold text-copper">
                Continue Reading
              </p>
              <h2 className="font-heading text-lg font-semibold text-ink">
                {recentEntry.book.title}
              </h2>
              <p className="text-xs text-[#466070]">
                {recentEntry.progress.chapterTitle} (Chapter{" "}
                {recentEntry.progress.chapterIdx + 1} of{" "}
                {recentEntry.progress.totalChapters})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openBookReader(recentEntry.book.id)}
            className="btn-copper inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
          >
            <span>Resume Reading</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      )}

      {/* Saved Bookmarks Strip */}
      {bookmarks.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-wide text-[#546E7E]">
            <Bookmark className="h-3.5 w-3.5 text-copper" />
            <span>Saved Chapter Bookmarks ({bookmarks.length})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {bookmarks.slice(0, 8).map((bm) => (
              <button
                key={bm.key}
                type="button"
                onClick={() => openBookReader(bm.bookId, bm.chapterIdx)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-white px-3 py-1.5 text-xs font-semibold text-ink shadow-sm transition hover:border-copper hover:text-copper"
              >
                <Bookmark className="h-3 w-3 fill-copper text-copper" />
                <span>
                  {bm.bookTitle}: {bm.chapterTitle}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter Ellen G. White Books"
        >
          {EGW_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-ink text-white"
                    : "bg-white text-[#466070] shadow-sm hover:bg-well hover:text-ink"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C8494]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, topics, SC, GC, DA..."
            aria-label="Search Ellen G. White Library"
            className="w-full rounded-lg border border-hairline bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {/* Section 1: 4 Complete In-App Books from User's Drive */}
      {localBooks.length > 0 && (
        <section className="space-y-5">
          <div className="border-b border-hairline pb-3">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.015em] text-ink">
              Complete In-App Books &amp; PDFs ({localBooks.length})
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
              Full chapter-by-chapter text ready to read on this site, alongside
              the original downloadable PDFs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {localBooks.map((book) => {
              const prog = progressMap[book.id];
              const pct =
                prog && prog.totalChapters
                  ? Math.round(((prog.chapterIdx + 1) / prog.totalChapters) * 100)
                  : 0;

              return (
                <article
                  key={book.id}
                  className="editorial-card editorial-card-interactive relative flex flex-col justify-between gap-5 overflow-hidden p-6 pl-7"
                >
                  <span
                    className={`absolute bottom-0 left-0 top-0 w-1.5 ${book.spineColor}`}
                    aria-hidden="true"
                  />

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-copper">
                        {book.categoryLabel}
                      </span>
                      <span className="rounded-full bg-paper px-2.5 py-0.5 font-semibold tabular-nums text-ink">
                        {book.abbr} · {book.year}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-heading text-2xl font-semibold leading-snug text-ink">
                        {book.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium tabular-nums text-[#546E7E]">
                        {book.chaptersCount} chapters · {book.pagesCount} pages
                        · Full in-app reader &amp; PDF
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-[#3C5565]">
                      {book.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {book.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-paper px-2.5 py-0.5 text-[11px] font-medium text-[#466070]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {prog && (
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-[11.5px] font-medium text-[#546E7E]">
                          <span className="max-w-[78%] truncate">
                            {prog.chapterTitle}
                          </span>
                          <span className="font-semibold tabular-nums text-copper">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-well">
                          <div
                            className="h-full rounded-full bg-copper transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-hairline pt-4">
                    <button
                      type="button"
                      onClick={() => openBookReader(book.id)}
                      className="btn-ink inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{prog ? "Continue Reading" : "Read Now"}</span>
                    </button>
                    {book.pdfPath && (
                      <a
                        href={book.pdfPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
                      >
                        <FileText className="h-3.5 w-3.5 text-copper" />
                        <span>PDF</span>
                      </a>
                    )}
                    <a
                      href={book.egwEstateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${book.title} on EGW Writings`}
                      title="Open on EGW Writings"
                      className="btn-outline inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Section 2: Essential EGW Estate Collection (Swiss Open Ledger / Grid) */}
      {estateBooks.length > 0 && (
        <section className="grid grid-cols-1 gap-8 border-t border-hairline pt-10 lg:grid-cols-[0.34fr_0.66fr] lg:items-start">
          <div className="space-y-3 lg:sticky lg:top-28">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-ink">
              Essential EGW Estate Collection
            </h2>
            <p className="text-sm leading-relaxed text-[#466070]">
              Direct verified links to {estateBooks.length} foundational works
              on the official Ellen G. White Estate online reader.
            </p>
            <a
              href="https://egwwritings.org/apps"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-ink underline decoration-hairline underline-offset-4 transition hover:text-copper hover:decoration-copper"
            >
              <span>Download the free EGW Writings mobile &amp; desktop app</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="divide-y divide-hairline border-t border-hairline lg:border-t-0">
            {estateBooks.map((book, idx) => (
              <article
                key={book.id}
                className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-center ${
                  idx === 0 ? "pb-6" : "py-6"
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-copper">
                      {book.categoryLabel}
                    </span>
                    <span className="tabular-nums text-[#546E7E]">
                      {book.abbr} · {book.year}
                    </span>
                  </div>
                  <h3 className="font-heading text-xl font-semibold text-ink">
                    {book.title}
                  </h3>
                  <p className="max-w-[56ch] text-sm leading-relaxed text-[#466070]">
                    {book.description}
                  </p>
                </div>

                <a
                  href={book.egwEstateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
                >
                  <span>Read Online</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Empty Search Fallback */}
      {filteredBooks.length === 0 && (
        <div className="editorial-card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-sm text-[#466070]">
            No books in this catalog matched &ldquo;{search}&rdquo;.
          </p>
          <a
            href={egwArchiveSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
          >
            <span>Search &ldquo;{search}&rdquo; Across All EGW Writings</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Full Editorial Book Reader Modal (Portaled to body above sticky header) */}
      {readerOpen &&
        activeBookMeta &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[140] flex items-center justify-center bg-[#091822]/55 p-2 backdrop-blur-sm sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="egw-reader-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setReaderOpen(false);
            }}
          >
          <div className="animate-fade-up flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            {/* Reader Header */}
            <div className="flex items-start justify-between gap-3 border-b border-hairline bg-paper px-4 py-3.5 sm:px-6">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-copper">
                    {activeBookMeta.abbr} · {activeBookMeta.year}
                  </span>
                  {activeBookData && (
                    <span className="tabular-nums text-[#546E7E]">
                      Chapter {chapterIdx + 1} of{" "}
                      {activeBookData.chapters.length}
                    </span>
                  )}
                </div>
                <h2
                  id="egw-reader-title"
                  className="font-heading mt-0.5 truncate text-lg font-semibold text-ink sm:text-xl"
                >
                  {activeBookMeta.title}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {activeBookMeta.pdfPath && (
                  <a
                    href={activeBookMeta.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline hidden h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold sm:inline-flex"
                  >
                    <FileText className="h-3.5 w-3.5 text-copper" />
                    <span>PDF</span>
                  </a>
                )}
                <a
                  href={activeBookMeta.egwEstateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline hidden h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold sm:inline-flex"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Estate</span>
                </a>
                <button
                  type="button"
                  onClick={() => setReaderOpen(false)}
                  aria-label="Close reader"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#466070] transition hover:bg-well hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Reader Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-white px-4 py-2.5 sm:px-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                    sidebarOpen
                      ? "border-ink bg-ink text-white"
                      : "border-hairline bg-paper text-ink hover:border-ink"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  <span>
                    Chapters
                    {activeBookData ? ` (${activeBookData.chapters.length})` : ""}
                  </span>
                </button>

                {activeBookData && (
                  <button
                    type="button"
                    onClick={toggleBookmark}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      isCurrentBookmarked
                        ? "border-copper bg-copper/10 text-copper"
                        : "border-hairline bg-white text-ink hover:border-ink"
                    }`}
                  >
                    <Bookmark
                      className={`h-3.5 w-3.5 ${
                        isCurrentBookmarked ? "fill-copper text-copper" : ""
                      }`}
                    />
                    <span>{isCurrentBookmarked ? "Bookmarked" : "Bookmark"}</span>
                  </button>
                )}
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

            {/* Reader Body */}
            {loadingBook ? (
              <div className="flex-1 space-y-3 p-8">
                <p className="text-sm text-[#466070]">
                  Opening {activeBookMeta.title}...
                </p>
                <div className="h-4 w-2/5 animate-pulse rounded bg-well" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-well" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-well" />
              </div>
            ) : readerError || !activeBookData ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="max-w-md text-sm text-[#466070]">
                  {readerError || "Unable to display this book."}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  {activeBookMeta.pdfPath && (
                    <a
                      href={activeBookMeta.pdfPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Open Original PDF</span>
                    </a>
                  )}
                  <a
                    href={activeBookMeta.egwEstateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Read on EGW Writings</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[19rem_minmax(0,1fr)]">
                {/* Chapters & Search Sidebar */}
                {sidebarOpen && (
                  <aside className="flex max-h-60 min-h-0 flex-col border-b border-hairline bg-paper/65 lg:max-h-none lg:border-b-0 lg:border-r">
                    <div className="border-b border-hairline p-3">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6C8494]" />
                        <input
                          type="search"
                          value={inBookQuery}
                          onChange={(e) => setInBookQuery(e.target.value)}
                          placeholder="Search inside book..."
                          className="w-full rounded-lg border border-hairline bg-white py-1.5 pl-8 pr-2.5 text-xs text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex-1 space-y-1 overflow-y-auto p-2.5">
                      {chapterSearchMatches.length > 0 ? (
                        chapterSearchMatches.map(({ ch, idx, count }) => {
                          const active = idx === chapterIdx;
                          const chBookmarked = bookmarks.some(
                            (b) => b.key === `${activeBookId}:${idx}`
                          );
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => selectChapter(idx)}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                                active
                                  ? "bg-ink font-semibold text-white"
                                  : "text-[#2C4656] hover:bg-white hover:text-ink"
                              }`}
                            >
                              <span className="truncate">{ch.title}</span>
                              <span className="flex shrink-0 items-center gap-1.5">
                                {count > 0 && (
                                  <span
                                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                                      active
                                        ? "bg-white/20 text-white"
                                        : "bg-copper/15 text-copper"
                                    }`}
                                  >
                                    {count}
                                  </span>
                                )}
                                {chBookmarked && (
                                  <Bookmark
                                    className={`h-3 w-3 ${
                                      active
                                        ? "fill-white text-white"
                                        : "fill-copper text-copper"
                                    }`}
                                  />
                                )}
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <p className="p-4 text-center text-xs text-[#546E7E]">
                          No chapters matched &ldquo;{inBookQuery}&rdquo;.
                        </p>
                      )}
                    </div>
                  </aside>
                )}

                {/* Chapter Prose Pane */}
                <div
                  className={`flex min-h-0 flex-col overflow-hidden bg-white ${
                    sidebarOpen ? "" : "lg:col-span-2"
                  }`}
                >
                  <div
                    ref={scrollPaneRef}
                    className="flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-8"
                  >
                    {currentChapter && (
                      <article
                        className={`reading-prose mx-auto max-w-[44rem] ${SIZE_CLASSES[fontSize]} ${
                          serifMode ? "prose-serif" : ""
                        }`}
                      >
                        <div className="mb-6 border-b border-hairline pb-4">
                          <p className="font-sans text-xs font-semibold tabular-nums text-copper">
                            {activeBookMeta.title} · Page{" "}
                            {currentChapter.startPage}
                          </p>
                          <h1 className="!my-1 font-heading text-2xl font-semibold text-ink sm:text-[1.85rem]">
                            {currentChapter.title}
                          </h1>
                        </div>

                        {currentChapter.paragraphs.map((para, pIdx) => (
                          <p key={pIdx}>
                            {renderHighlightedParagraph(para, inBookQuery)}
                          </p>
                        ))}
                      </article>
                    )}
                  </div>

                  {/* Prev / Next Chapter Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-paper/65 px-4 py-3 sm:px-6">
                    <button
                      type="button"
                      disabled={chapterIdx <= 0}
                      onClick={() => selectChapter(chapterIdx - 1)}
                      className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold disabled:pointer-events-none disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Previous</span>
                    </button>
                    <span className="text-xs font-semibold tabular-nums text-[#546E7E]">
                      {chapterIdx + 1} / {activeBookData.chapters.length} (
                      {Math.round(
                        ((chapterIdx + 1) / activeBookData.chapters.length) *
                          100
                      )}
                      %)
                    </span>
                    <button
                      type="button"
                      disabled={chapterIdx >= activeBookData.chapters.length - 1}
                      onClick={() => selectChapter(chapterIdx + 1)}
                      className="btn-ink inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold disabled:pointer-events-none disabled:opacity-40"
                    >
                      <span>Next Chapter</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
