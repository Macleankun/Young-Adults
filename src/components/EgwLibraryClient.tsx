"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  HelpCircle,
  Highlighter,
  Image as ImageIcon,
  List,
  MapPin,
  MessageSquare,
  Moon,
  Reply,
  Search,
  Send,
  Share2,
  StickyNote,
  Sun,
  Trash2,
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
import { recordReadingActivity } from "@/lib/readingStreak";
import type { CommunityPost } from "@/lib/storage";
import { LofiToolbarButton } from "./ChristianLofiProvider";
import { ReadingStreakBadge } from "./ReadingStreakBadge";
import { StoryCardModal, type StoryCardPayload } from "./StoryCardModal";
import { useUI } from "./ToastProvider";

const STORAGE_PROGRESS_KEY = "ya_egw_progress_v1";
const STORAGE_BOOKMARKS_KEY = "ya_egw_bookmarks_v1";
const STORAGE_LINE_SPOTS_KEY = "ya_egw_line_spots_v1";
const STORAGE_HIGHLIGHTS_KEY = "ya_egw_highlights_v1";
const STORAGE_NOTES_KEY = "ya_egw_notes_v1";
const STORAGE_PREFS_KEY = "ya_reader_prefs_v1";

const FONT_SIZES = ["sm", "md", "lg", "xl"] as const;
type FontSize = (typeof FONT_SIZES)[number];

type HighlightTone = "copper" | "sage" | "sky";

const HIGHLIGHT_STYLES: Record<HighlightTone, { bg: string; label: string; dot: string }> = {
  copper: {
    bg: "bg-[#FDE9DB] border-l-2 border-copper",
    label: "Copper",
    dot: "bg-[#E7A983]",
  },
  sage: {
    bg: "bg-[#E2F2E8] border-l-2 border-emerald-700",
    label: "Sage",
    dot: "bg-emerald-500",
  },
  sky: {
    bg: "bg-[#DFEEF9] border-l-2 border-spruce",
    label: "Sky",
    dot: "bg-sky-500",
  },
};

const SIZE_CLASSES: Record<FontSize, string> = {
  sm: "text-[15px]",
  md: "text-[16.5px]",
  lg: "text-[18.5px]",
  xl: "text-[20.5px]",
};

interface BookProgress {
  chapterIdx: number;
  paragraphIdx?: number;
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

interface LineSpot {
  bookId: string;
  bookTitle: string;
  chapterIdx: number;
  chapterTitle: string;
  paragraphIdx: number;
  snippet: string;
  updatedAt: number;
}

interface ParagraphHighlight {
  key: string; // bookId:chIdx:pIdx
  bookId: string;
  chapterIdx: number;
  chapterTitle: string;
  paragraphIdx: number;
  tone: HighlightTone;
  snippet: string;
  updatedAt: number;
}

interface ParagraphNote {
  key: string; // bookId:chIdx:pIdx
  bookId: string;
  chapterIdx: number;
  chapterTitle: string;
  paragraphIdx: number;
  note: string;
  snippet: string;
  updatedAt: number;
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

  const [category, setCategory] = useState<"all" | EgwCategory>("all");
  const [search, setSearch] = useState("");

  const [progressMap, setProgressMap] = useState<Record<string, BookProgress>>({});
  const [bookmarks, setBookmarks] = useState<BookBookmark[]>([]);
  const [lineSpots, setLineSpots] = useState<Record<string, LineSpot>>({});
  const [highlights, setHighlights] = useState<Record<string, ParagraphHighlight>>({});
  const [notes, setNotes] = useState<Record<string, ParagraphNote>>({});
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

  // Reader modal state
  const [bookCache, setBookCache] = useState<Record<string, EgwBookData>>({});
  const [readerOpen, setReaderOpen] = useState(false);
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [targetParagraphIdx, setTargetParagraphIdx] = useState<number | null>(null);
  const [loadingBook, setLoadingBook] = useState(false);
  const [readerError, setReaderError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<"chapters" | "annotations" | "community">("chapters");
  const [inBookQuery, setInBookQuery] = useState("");

  // Selected paragraph interaction (highlight / line spot / note)
  const [activeParaIdx, setActiveParaIdx] = useState<number | null>(null);
  const [editingNoteIdx, setEditingNoteIdx] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  // Book community comments & questions state
  const [bookPosts, setBookPosts] = useState<CommunityPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [postKind, setPostKind] = useState<"book-comment" | "book-question">("book-comment");
  const [postAuthor, setPostAuthor] = useState("");
  const [postBody, setPostBody] = useState("");
  const [postingCommunity, setPostingCommunity] = useState(false);
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);
  const [sharingParaKey, setSharingParaKey] = useState<string | null>(null);
  const [sharedParaKeys, setSharedParaKeys] = useState<string[]>([]);
  const [annotationQuery, setAnnotationQuery] = useState("");
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [storyPayload, setStoryPayload] = useState<StoryCardPayload | null>(
    null
  );

  function buildBookAnnotationsExport(bookTitle: string, bookHighlights: ParagraphHighlight[], bookNotes: ParagraphNote[]): string {
    const lines: string[] = [`*${bookTitle} — My Study Highlights & Notes*`];
    if (bookHighlights.length > 0) {
      lines.push("", "Highlights:");
      bookHighlights.forEach((h, i) => {
        lines.push(`${i + 1}. ${h.chapterTitle} (¶${h.paragraphIdx + 1}): "${h.snippet}..."`);
      });
    }
    if (bookNotes.length > 0) {
      lines.push("", "Personal Notes:");
      bookNotes.forEach((n, i) => {
        lines.push(`${i + 1}. ${n.chapterTitle} (¶${n.paragraphIdx + 1}): ${n.note}`);
      });
    }
    lines.push("", "Read on LCC Young Adults: https://young-adults-six.vercel.app/library");
    return lines.join("\n");
  }

  async function handleCopyBookAnnotations() {
    if (!activeBookMeta) return;
    const text = buildBookAnnotationsExport(
      activeBookMeta.title,
      activeBookAnnotations.highlights,
      activeBookAnnotations.notes
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      showToast("Copied all your highlights & notes for this book!", "success");
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      showToast("Could not copy to clipboard.", "amber");
    }
  }

  async function handleCopyAllLibraryAnnotations() {
    const allHl = Object.values(highlights).sort((a, b) => b.updatedAt - a.updatedAt);
    const allNt = Object.values(notes).sort((a, b) => b.updatedAt - a.updatedAt);
    if (allHl.length === 0 && allNt.length === 0) return;
    const text = buildBookAnnotationsExport("Ellen G. White Library", allHl, allNt);
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied all your library highlights & notes!", "success");
    } catch {
      showToast("Could not copy to clipboard.", "amber");
    }
  }

  async function shareHighlightToGroup(pIdx: number, paraText: string) {
    if (!activeBookId || !activeBookMeta || !currentChapter) return;
    const pKey = `${activeBookId}:${chapterIdx}:${pIdx}`;
    if (sharingParaKey === pKey || sharedParaKeys.includes(pKey)) return;
    setSharingParaKey(pKey);
    try {
      const snippet = paraText.trim().slice(0, 290);
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "book-highlight",
          contextId: activeBookId,
          contextLabel: `${activeBookMeta.title} (${currentChapter.title})`,
          authorName: null,
          body: `"${snippet}${paraText.trim().length > 290 ? "..." : ""}"`,
        }),
      });
      if (!res.ok) {
        showToast("Could not share highlight right now.", "amber");
        return;
      }
      setSharedParaKeys((prev) => [...prev, pKey]);
      showToast("Passage shared to the Community Shared Highlights feed!", "success");
    } catch {
      showToast("Network error while sharing highlight.", "amber");
    } finally {
      setSharingParaKey(null);
    }
  }

  const scrollPaneRef = useRef<HTMLDivElement>(null);

  // Hydrate saved reader state
  useEffect(() => {
    try {
      const p = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (p) setProgressMap(JSON.parse(p));
      const b = window.localStorage.getItem(STORAGE_BOOKMARKS_KEY);
      if (b) setBookmarks(JSON.parse(b));
      const s = window.localStorage.getItem(STORAGE_LINE_SPOTS_KEY);
      if (s) setLineSpots(JSON.parse(s));
      const h = window.localStorage.getItem(STORAGE_HIGHLIGHTS_KEY);
      if (h) setHighlights(JSON.parse(h));
      const n = window.localStorage.getItem(STORAGE_NOTES_KEY);
      if (n) setNotes(JSON.parse(n));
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
    (bookId: string, idx: number, data: EgwBookData, paraIdx?: number) => {
      const ch = data.chapters[idx];
      if (!ch) return;
      recordReadingActivity();
      setProgressMap((prev) => {
        const next: Record<string, BookProgress> = {
          ...prev,
          [bookId]: {
            chapterIdx: idx,
            paragraphIdx: paraIdx ?? prev[bookId]?.paragraphIdx,
            chapterTitle: ch.title,
            totalChapters: data.chapters.length,
            updatedAt: Date.now(),
          },
        };
        try {
          window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const loadBookCommunityPosts = useCallback(async (bookId: string) => {
    setLoadingPosts(true);
    try {
      const res = await fetch(
        `/api/community?contextId=${encodeURIComponent(bookId)}`
      );
      if (res.ok) {
        const data = (await res.json()) as { posts?: CommunityPost[] };
        setBookPosts(data.posts || []);
      }
    } catch {
      setBookPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  const openBookReader = useCallback(
    async (
      bookId: string,
      explicitChapter?: number,
      explicitParagraph?: number,
      initialTab: "chapters" | "annotations" | "community" = "chapters"
    ) => {
      const meta = EGW_BOOKS.find((b) => b.id === bookId);
      if (!meta) return;

      const savedSpot = lineSpots[bookId];
      const savedIdx =
        explicitChapter !== undefined
          ? explicitChapter
          : savedSpot
          ? savedSpot.chapterIdx
          : progressMap[bookId]?.chapterIdx ?? 0;

      const targetPara =
        explicitParagraph !== undefined
          ? explicitParagraph
          : explicitChapter === undefined && savedSpot
          ? savedSpot.paragraphIdx
          : null;

      setActiveBookId(bookId);
      setChapterIdx(savedIdx);
      setTargetParagraphIdx(targetPara);
      setActiveParaIdx(null);
      setEditingNoteIdx(null);
      setInBookQuery("");
      setReaderError(null);
      setSidebarTab(initialTab);
      setSidebarOpen(
        initialTab !== "chapters" ||
          (typeof window !== "undefined" ? window.innerWidth >= 1024 : true)
      );
      setReaderOpen(true);

      void loadBookCommunityPosts(bookId);

      const cached = bookCache[bookId];
      if (cached) {
        const clamped = Math.max(0, Math.min(savedIdx, cached.chapters.length - 1));
        setChapterIdx(clamped);
        saveProgress(bookId, clamped, cached, targetPara ?? undefined);
        return;
      }

      setLoadingBook(true);
      try {
        const res = await fetch(meta.dataPath);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: EgwBookData = await res.json();
        setBookCache((prev) => ({ ...prev, [bookId]: data }));
        const clamped = Math.max(0, Math.min(savedIdx, data.chapters.length - 1));
        setChapterIdx(clamped);
        saveProgress(bookId, clamped, data, targetPara ?? undefined);
      } catch {
        setReaderError(
          "Could not load the in-app text for this book right now. You can still open the PDF directly."
        );
      } finally {
        setLoadingBook(false);
      }
    },
    [bookCache, lineSpots, loadBookCommunityPosts, progressMap, saveProgress]
  );

  // Scroll smoothly to target paragraph when jumping to a saved spot or highlight
  useEffect(() => {
    if (!readerOpen || loadingBook || targetParagraphIdx === null) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`egw-para-${targetParagraphIdx}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      setTargetParagraphIdx(null);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [readerOpen, loadingBook, chapterIdx, targetParagraphIdx]);

  // Auto-open book if ?book=<id> is in URL
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reqBook = params.get("book");
    if (reqBook && EGW_BOOKS.some((b) => b.id === reqBook)) {
      void openBookReader(reqBook);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock body scroll & Escape close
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
  const currentChapter = activeBookData?.chapters[chapterIdx] ?? null;

  const selectChapter = (nextIdx: number, scrollParaIdx?: number) => {
    if (!activeBookData || !activeBookId) return;
    const clamped = Math.max(
      0,
      Math.min(nextIdx, activeBookData.chapters.length - 1)
    );
    setChapterIdx(clamped);
    setActiveParaIdx(null);
    setEditingNoteIdx(null);
    saveProgress(activeBookId, clamped, activeBookData);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    if (scrollParaIdx !== undefined) {
      setTargetParagraphIdx(scrollParaIdx);
    } else if (scrollPaneRef.current) {
      scrollPaneRef.current.scrollTop = 0;
    }
  };

  const toggleChapterBookmark = () => {
    if (!activeBookId || !activeBookMeta || !activeBookData || !currentChapter)
      return;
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
              chapterTitle: currentChapter.title,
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
        // ignore
      }
      showToast(
        exists ? "Chapter bookmark removed." : `Bookmarked "${currentChapter.title}"`,
        exists ? "amber" : "success"
      );
      return next;
    });
  };

  const markLineSpot = (pIdx: number, paraText: string) => {
    if (!activeBookId || !activeBookMeta || !activeBookData || !currentChapter)
      return;
    const spot: LineSpot = {
      bookId: activeBookId,
      bookTitle: activeBookMeta.title,
      chapterIdx,
      chapterTitle: currentChapter.title,
      paragraphIdx: pIdx,
      snippet: paraText.slice(0, 110),
      updatedAt: Date.now(),
    };
    setLineSpots((prev) => {
      const next = { ...prev, [activeBookId]: spot };
      try {
        window.localStorage.setItem(STORAGE_LINE_SPOTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    saveProgress(activeBookId, chapterIdx, activeBookData, pIdx);
    showToast(`Reading spot saved at paragraph ${pIdx + 1}.`, "success");
  };

  const setParagraphHighlight = (
    pIdx: number,
    paraText: string,
    tone: HighlightTone | null
  ) => {
    if (!activeBookId || !currentChapter) return;
    const key = `${activeBookId}:${chapterIdx}:${pIdx}`;
    setHighlights((prev) => {
      const next = { ...prev };
      if (!tone) {
        delete next[key];
      } else {
        next[key] = {
          key,
          bookId: activeBookId,
          chapterIdx,
          chapterTitle: currentChapter.title,
          paragraphIdx: pIdx,
          tone,
          snippet: paraText.slice(0, 140),
          updatedAt: Date.now(),
        };
      }
      try {
        window.localStorage.setItem(STORAGE_HIGHLIGHTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    showToast(
      tone ? "Passage highlighted." : "Highlight cleared.",
      tone ? "success" : "amber"
    );
  };

  const saveParagraphNote = (pIdx: number, paraText: string) => {
    if (!activeBookId || !currentChapter) return;
    const key = `${activeBookId}:${chapterIdx}:${pIdx}`;
    const trimmed = noteDraft.trim();
    setNotes((prev) => {
      const next = { ...prev };
      if (!trimmed) {
        delete next[key];
      } else {
        next[key] = {
          key,
          bookId: activeBookId,
          chapterIdx,
          chapterTitle: currentChapter.title,
          paragraphIdx: pIdx,
          note: trimmed,
          snippet: paraText.slice(0, 120),
          updatedAt: Date.now(),
        };
      }
      try {
        window.localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setEditingNoteIdx(null);
    setNoteDraft("");
    showToast(trimmed ? "Personal study note saved." : "Note removed.", "success");
  };

  const deleteParagraphNote = (key: string) => {
    setNotes((prev) => {
      const next = { ...prev };
      delete next[key];
      try {
        window.localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    showToast("Note deleted.", "amber");
  };

  async function handleCommunityPostSubmit(e: FormEvent) {
    e.preventDefault();
    if (!activeBookMeta || postBody.trim().length < 2 || postingCommunity) return;
    setPostingCommunity(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: postKind,
          contextId: activeBookMeta.id,
          contextLabel: currentChapter
            ? `${activeBookMeta.title} (${currentChapter.title})`
            : activeBookMeta.title,
          authorName: postAuthor.trim() || null,
          body: postBody.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not post right now.", "amber");
        return;
      }
      setBookPosts((prev) => [data.post as CommunityPost, ...prev]);
      setPostBody("");
      showToast(
        postKind === "book-question"
          ? "Question posted to the community board!"
          : "Comment shared with the group!",
        "success"
      );
    } catch {
      showToast("Network error while posting.", "amber");
    } finally {
      setPostingCommunity(false);
    }
  }

  async function handleCommunityReplySubmit(e: FormEvent, parentId: string) {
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
            authorName: replyAuthor.trim() || null,
            body: replyBody.trim(),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not post reply.", "amber");
        return;
      }
      setBookPosts((prev) =>
        prev.map((p) =>
          p.id === parentId ? { ...p, replies: [...p.replies, data.reply] } : p
        )
      );
      setReplyBody("");
      setReplyAuthor("");
      setReplyOpenId(null);
      showToast("Reply posted!", "success");
    } catch {
      showToast("Network error while replying.", "amber");
    } finally {
      setReplying(false);
    }
  }

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EGW_BOOKS.filter((book) => {
      if (category !== "all" && book.category !== category) return false;
      if (q) {
        const hay =
          `${book.title} ${book.abbr} ${book.year} ${book.categoryLabel} ${book.description} ${book.tags.join(" ")}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [category, search]);

  const recentEntry = useMemo(() => {
    const sorted = Object.entries(progressMap).sort(
      (a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0)
    );
    if (!sorted.length) return null;
    const book = EGW_BOOKS.find((b) => b.id === sorted[0][0]);
    return book
      ? { book, progress: sorted[0][1], spot: lineSpots[book.id] || null }
      : null;
  }, [progressMap, lineSpots]);

  const activeBookAnnotations = useMemo(() => {
    if (!activeBookId) return { highlights: [], notes: [], spot: null as LineSpot | null };
    return {
      spot: lineSpots[activeBookId] || null,
      highlights: Object.values(highlights)
        .filter((h) => h.bookId === activeBookId)
        .sort((a, b) => a.chapterIdx - b.chapterIdx || a.paragraphIdx - b.paragraphIdx),
      notes: Object.values(notes)
        .filter((n) => n.bookId === activeBookId)
        .sort((a, b) => a.chapterIdx - b.chapterIdx || a.paragraphIdx - b.paragraphIdx),
    };
  }, [activeBookId, highlights, notes, lineSpots]);

  const egwArchiveSearchUrl = search.trim()
    ? `https://m.egwwritings.org/en/search?query=${encodeURIComponent(search.trim())}`
    : "https://m.egwwritings.org/en";

  const sizeIdx = FONT_SIZES.indexOf(fontSize);
  const currentBookmarkKey = activeBookId ? `${activeBookId}:${chapterIdx}` : "";
  const isCurrentBookmarked = bookmarks.some((b) => b.key === currentBookmarkKey);
  const activeBookSpot = activeBookId ? lineSpots[activeBookId] || null : null;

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

  const totalHighlightsCount = Object.keys(highlights).length;
  const totalNotesCount = Object.keys(notes).length;

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Dark Exhibition Archive Header */}
      <section className="w-full bg-[#0A0B0E] pb-10 pt-28 text-white sm:pb-12 sm:pt-36">
        <div className="mx-auto max-w-[1360px] space-y-8 px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
                Spirit of Prophecy Archive · All 18 Books Readable In-App
              </p>
              <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-7xl">
                Ellen G. White Library
              </h1>
              <p className="text-sm leading-relaxed text-white/70 sm:text-base">
                Read every classic right inside the site with line-level reading
                spots, 3-color highlighting, personal study notes, in-book
                search, PDFs, and shared Q&amp;A.
              </p>
              <div className="pt-1">
                <ReadingStreakBadge variant="dark" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/community"
                className="inline-flex h-10 items-center gap-2 border border-white/25 bg-white/5 px-4 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#B8281E]" />
                <span>Book Q&amp;A Board</span>
              </Link>
              <a
                href={egwArchiveSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-copper inline-flex h-10 items-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em]"
              >
                <span>
                  {search.trim()
                    ? `Search "${search.trim()}"`
                    : "EGW Estate Archive"}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Underlined Category Index + Search Directly on Dark Stage */}
          <div className="flex flex-col gap-4 border-t border-white/15 pt-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="no-scrollbar flex items-center gap-4 overflow-x-auto sm:gap-5"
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
                    className={`relative shrink-0 whitespace-nowrap pb-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
                      active
                        ? "text-white"
                        : "text-white/55 hover:text-white/90"
                    }`}
                  >
                    {cat.label}
                    {active && (
                      <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#B8281E]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:max-w-[260px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search titles, topics, SC, DA, GC..."
                aria-label="Search Ellen G. White Library"
                className="w-full border border-white/20 bg-[#141720] py-2 pl-9 pr-3 text-sm text-white placeholder-white/45 focus:border-[#B8281E] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Warm Alabaster Bookshelf Exhibition */}
      <div className="w-full bg-[#F6F2EB] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] space-y-8 px-5 sm:px-8">

      {/* Continue Reading Banner (with exact line spot!) */}
      {recentEntry && (
        <section className="flex flex-wrap items-center justify-between gap-4 border-l-4 border-[#B8281E] bg-white p-6">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#0A0B0E] text-[#F2A154]">
              <BookMarked className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B8281E]">
                {recentEntry.spot
                  ? `Stopped at Paragraph ${recentEntry.spot.paragraphIdx + 1}`
                  : "Continue Reading"}
              </p>
              <h2 className="font-display text-2xl font-extrabold uppercase italic text-[#111215]">
                {recentEntry.book.title}
              </h2>
              <p className="text-xs font-medium text-[#52555D]">
                {recentEntry.progress.chapterTitle} (Chapter{" "}
                {recentEntry.progress.chapterIdx + 1} of{" "}
                {recentEntry.progress.totalChapters})
              </p>
              {recentEntry.spot && (
                <p className="mt-1 line-clamp-1 max-w-xl font-serif text-xs italic text-[#6D7078]">
                  &ldquo;{recentEntry.spot.snippet}...&rdquo;
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void openBookReader(recentEntry.book.id)}
            className="btn-copper inline-flex h-10 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.1em]"
          >
            <span>Resume Exact Spot</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      )}

      {/* Personal Study Summary Bar (Bookmarks, Highlights, Notes) */}
      {(bookmarks.length > 0 || totalHighlightsCount > 0 || totalNotesCount > 0) && (
        <section className="flex flex-wrap items-center gap-2 text-xs">
          {bookmarks.slice(0, 5).map((bm) => (
            <button
              key={bm.key}
              type="button"
              onClick={() => void openBookReader(bm.bookId, bm.chapterIdx)}
              className="inline-flex items-center gap-1.5 border border-[#D5D1C8] bg-white px-3 py-1.5 font-semibold text-[#111215] transition hover:border-[#B8281E] hover:text-[#B8281E]"
            >
              <Bookmark className="h-3 w-3 fill-[#B8281E] text-[#B8281E]" />
              <span>
                {bm.bookTitle}: {bm.chapterTitle}
              </span>
            </button>
          ))}
          {totalHighlightsCount > 0 && (
            <span className="inline-flex items-center gap-1.5 border border-[#D5D1C8] bg-white px-3 py-1.5 font-semibold text-[#111215]">
              <Highlighter className="h-3.5 w-3.5 text-[#B8281E]" />
              <span>{totalHighlightsCount} highlights</span>
            </span>
          )}
          {totalNotesCount > 0 && (
            <span className="inline-flex items-center gap-1.5 border border-[#D5D1C8] bg-white px-3 py-1.5 font-semibold text-[#111215]">
              <StickyNote className="h-3.5 w-3.5 text-[#111215]" />
              <span>{totalNotesCount} notes</span>
            </span>
          )}
          {(totalHighlightsCount > 0 || totalNotesCount > 0) && (
            <button
              type="button"
              onClick={() => void handleCopyAllLibraryAnnotations()}
              className="inline-flex items-center gap-1.5 border border-[#B8281E]/40 bg-[#0A0B0E] px-3 py-1.5 font-semibold text-[#F2A154] transition hover:bg-[#B8281E] hover:text-white"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy All Highlights &amp; Notes</span>
            </button>
          )}
        </section>
      )}

      {/* All 18 Complete In-App Books Grid (Sharp Architectural Mats) */}
      {filteredBooks.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const prog = progressMap[book.id];
            const spot = lineSpots[book.id];
            const pct =
              prog && prog.totalChapters
                ? Math.round(((prog.chapterIdx + 1) / prog.totalChapters) * 100)
                : 0;
            const bookNoteCount = Object.values(notes).filter(
              (n) => n.bookId === book.id
            ).length;
            const bookHlCount = Object.values(highlights).filter(
              (h) => h.bookId === book.id
            ).length;

            return (
              <article
                key={book.id}
                className="tile-zoom group flex flex-col justify-between gap-5 bg-white p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="bg-[#0A0B0E] px-2.5 py-1 font-display text-sm font-extrabold uppercase tracking-widest text-white">
                      {book.abbr}
                    </span>
                    <div className="text-right">
                      <span className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#B8281E]">
                        {book.categoryLabel}
                      </span>
                      <span className="text-[11px] font-semibold tabular-nums text-[#6D7078]">
                        {book.year} · {book.chaptersCount} ch.
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl font-extrabold uppercase italic leading-[1.02] tracking-[0.02em] text-[#111215] transition group-hover:text-[#B8281E]">
                      {book.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#52555D]">
                      {book.description}
                    </p>
                  </div>

                  {(prog || spot || bookHlCount > 0 || bookNoteCount > 0) && (
                    <div className="space-y-1.5 border-l-2 border-[#B8281E] bg-[#F6F2EB] p-3">
                      {prog && (
                        <>
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#52555D]">
                            <span className="max-w-[78%] truncate">
                              {spot
                                ? `Spot: ${spot.chapterTitle} (¶${spot.paragraphIdx + 1})`
                                : prog.chapterTitle}
                            </span>
                            <span className="font-bold tabular-nums text-[#B8281E]">
                              {pct}%
                            </span>
                          </div>
                          <div className="h-1 w-full overflow-hidden bg-[#DDD5C9]">
                            <div
                              className="h-full bg-[#B8281E] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </>
                      )}
                      {(bookHlCount > 0 || bookNoteCount > 0) && (
                        <p className="text-[11px] font-semibold text-[#52555D]">
                          {bookHlCount} highlights · {bookNoteCount} notes
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#E6E3DC] pt-4">
                  <button
                    type="button"
                    onClick={() => void openBookReader(book.id)}
                    className="btn-ink inline-flex h-10 flex-1 items-center justify-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{prog || spot ? "Continue" : "Read Book"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void openBookReader(book.id, undefined, undefined, "community")
                    }
                    title="Comments & Questions on this book"
                    className="btn-outline inline-flex h-10 items-center gap-1 px-3 text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#B8281E]" />
                    <span>Q&amp;A</span>
                  </button>
                  <a
                    href={book.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open PDF"
                    className="btn-outline inline-flex h-10 items-center gap-1 px-3 text-xs font-bold uppercase tracking-[0.08em]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#B8281E]" />
                    <span>PDF</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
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
        </div>
      </div>

      {/* Full Editorial Book Reader Modal (Portaled to body) */}
      {readerOpen &&
        activeBookMeta &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[140] flex items-center justify-center bg-[#091822]/55 p-1.5 backdrop-blur-sm sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="egw-reader-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setReaderOpen(false);
            }}
          >
            <div className="animate-fade-up flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
              {/* Reader Header */}
              <div className="flex items-start justify-between gap-3 border-b border-hairline bg-paper px-4 py-3 sm:px-6">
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
                    {activeBookSpot && (
                      <button
                        type="button"
                        onClick={() =>
                          selectChapter(
                            activeBookSpot.chapterIdx,
                            activeBookSpot.paragraphIdx
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-copper/12 px-2 py-0.5 text-[11px] font-semibold text-copper hover:bg-copper/20"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>
                          Jump to Saved Spot (¶{activeBookSpot.paragraphIdx + 1})
                        </span>
                      </button>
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
                  <a
                    href={activeBookMeta.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline hidden h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold sm:inline-flex"
                  >
                    <FileText className="h-3.5 w-3.5 text-copper" />
                    <span>PDF</span>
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
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (sidebarOpen && sidebarTab === "chapters") {
                        setSidebarOpen(false);
                      } else {
                        setSidebarTab("chapters");
                        setSidebarOpen(true);
                      }
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      sidebarOpen && sidebarTab === "chapters"
                        ? "border-ink bg-ink text-white"
                        : "border-hairline bg-paper text-ink hover:border-ink"
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                    <span>Chapters</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (sidebarOpen && sidebarTab === "annotations") {
                        setSidebarOpen(false);
                      } else {
                        setSidebarTab("annotations");
                        setSidebarOpen(true);
                      }
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      sidebarOpen && sidebarTab === "annotations"
                        ? "border-ink bg-ink text-white"
                        : "border-hairline bg-paper text-ink hover:border-ink"
                    }`}
                  >
                    <Highlighter className="h-3.5 w-3.5" />
                    <span>
                      Highlights &amp; Notes (
                      {activeBookAnnotations.highlights.length +
                        activeBookAnnotations.notes.length}
                      )
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (sidebarOpen && sidebarTab === "community") {
                        setSidebarOpen(false);
                      } else {
                        setSidebarTab("community");
                        setSidebarOpen(true);
                      }
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      sidebarOpen && sidebarTab === "community"
                        ? "border-copper bg-copper text-white"
                        : "border-hairline bg-paper text-ink hover:border-ink"
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Q&amp;A &amp; Comments ({bookPosts.length})</span>
                  </button>

                  {activeBookData && (
                    <button
                      type="button"
                      onClick={toggleChapterBookmark}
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
                      <span className="hidden sm:inline">
                        {isCurrentBookmarked ? "Bookmarked" : "Bookmark Ch."}
                      </span>
                    </button>
                  )}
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
                  <a
                    href={activeBookMeta.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ink inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Open Original PDF</span>
                  </a>
                </div>
              ) : (
                <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[21rem_minmax(0,1fr)]">
                  {/* Left Sidebar: Chapters / Highlights & Notes / Community Q&A */}
                  {sidebarOpen && (
                    <aside className="flex max-h-80 min-h-0 flex-col border-b border-hairline bg-paper/70 lg:max-h-none lg:border-b-0 lg:border-r">
                      {sidebarTab === "chapters" && (
                        <>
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
                                const hasSpot =
                                  activeBookSpot?.chapterIdx === idx;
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
                                    <span className="flex shrink-0 items-center gap-1">
                                      {hasSpot && (
                                        <MapPin
                                          className={`h-3 w-3 ${
                                            active ? "text-white" : "text-copper"
                                          }`}
                                          aria-label="Reading spot saved here"
                                        />
                                      )}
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
                        </>
                      )}

                      {sidebarTab === "annotations" && (() => {
                        const q = annotationQuery.trim().toLowerCase();
                        const filteredNotes = q
                          ? activeBookAnnotations.notes.filter(
                              (n) =>
                                n.note.toLowerCase().includes(q) ||
                                n.chapterTitle.toLowerCase().includes(q)
                            )
                          : activeBookAnnotations.notes;
                        const filteredHighlights = q
                          ? activeBookAnnotations.highlights.filter(
                              (h) =>
                                h.snippet.toLowerCase().includes(q) ||
                                h.chapterTitle.toLowerCase().includes(q)
                            )
                          : activeBookAnnotations.highlights;
                        const hasAnyAnnotations =
                          activeBookAnnotations.highlights.length > 0 ||
                          activeBookAnnotations.notes.length > 0;
                        const waExportHref = activeBookMeta
                          ? `https://wa.me/?text=${encodeURIComponent(
                              buildBookAnnotationsExport(
                                activeBookMeta.title,
                                activeBookAnnotations.highlights.slice(0, 8),
                                activeBookAnnotations.notes.slice(0, 8)
                              )
                            )}`
                          : "#";

                        return (
                        <div className="flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
                          <div className="rounded-lg bg-white p-3 text-[#466070] shadow-sm">
                            <strong className="text-ink">Tip:</strong> Tap any
                            paragraph while reading to mark your exact stopping
                            line, highlight it in color, or add a personal note.
                          </div>

                          {/* Search & One-Tap Export Controls */}
                          <div className="space-y-2">
                            <div className="relative">
                              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6C8494]" />
                              <input
                                type="search"
                                value={annotationQuery}
                                onChange={(e) => setAnnotationQuery(e.target.value)}
                                placeholder="Search your highlights & notes..."
                                className="w-full rounded-lg border border-hairline bg-white py-1.5 pl-8 pr-2.5 text-xs text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
                              />
                            </div>

                            {hasAnyAnnotations && (
                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => void handleCopyBookAnnotations()}
                                  className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-[#0A0B0E] px-2 text-[11px] font-semibold text-[#F2A154] transition hover:bg-[#B8281E] hover:text-white"
                                >
                                  {copiedSummary ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      <span>Copied!</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      <span>Copy All</span>
                                    </>
                                  )}
                                </button>
                                <a
                                  href={waExportHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-[#15803d] px-2 text-[11px] font-semibold text-white transition hover:bg-[#166534]"
                                >
                                  <Share2 className="h-3 w-3" />
                                  <span>WhatsApp</span>
                                </a>
                              </div>
                            )}
                          </div>

                          {activeBookAnnotations.spot && (
                            <div className="space-y-1.5">
                              <h3 className="font-sans text-[11px] font-semibold uppercase tracking-wide text-copper">
                                Saved Stopping Line
                              </h3>
                              <button
                                type="button"
                                onClick={() =>
                                  selectChapter(
                                    activeBookAnnotations.spot!.chapterIdx,
                                    activeBookAnnotations.spot!.paragraphIdx
                                  )
                                }
                                className="w-full rounded-lg border border-copper/35 bg-white p-3 text-left transition hover:border-copper"
                              >
                                <div className="font-semibold text-ink">
                                  {activeBookAnnotations.spot.chapterTitle} (¶
                                  {activeBookAnnotations.spot.paragraphIdx + 1})
                                </div>
                                <p className="mt-1 line-clamp-2 text-[#466070]">
                                  &ldquo;{activeBookAnnotations.spot.snippet}...&rdquo;
                                </p>
                              </button>
                            </div>
                          )}

                          <div className="space-y-1.5">
                            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-wide text-[#546E7E]">
                              Personal Notes ({filteredNotes.length})
                            </h3>
                            {filteredNotes.length === 0 ? (
                              <p className="text-[#546E7E]">
                                {q
                                  ? `No notes matched "${annotationQuery}".`
                                  : "No notes in this book yet."}
                              </p>
                            ) : (
                              filteredNotes.map((n) => (
                                <div
                                  key={n.key}
                                  className="rounded-lg border border-hairline bg-white p-3"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        selectChapter(n.chapterIdx, n.paragraphIdx)
                                      }
                                      className="text-left font-semibold text-ink hover:text-copper"
                                    >
                                      {n.chapterTitle} · ¶{n.paragraphIdx + 1}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteParagraphNote(n.key)}
                                      aria-label="Delete note"
                                      className="text-[#6C8494] hover:text-copper"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <p className="mt-1.5 text-[#1c3545]">{n.note}</p>
                                </div>
                              ))
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-wide text-[#546E7E]">
                              Highlights ({filteredHighlights.length})
                            </h3>
                            {filteredHighlights.length === 0 ? (
                              <p className="text-[#546E7E]">
                                {q
                                  ? `No highlights matched "${annotationQuery}".`
                                  : "No highlighted passages yet."}
                              </p>
                            ) : (
                              filteredHighlights.map((h) => (
                                <button
                                  key={h.key}
                                  type="button"
                                  onClick={() =>
                                    selectChapter(h.chapterIdx, h.paragraphIdx)
                                  }
                                  className={`w-full rounded-lg p-3 text-left transition hover:opacity-90 ${HIGHLIGHT_STYLES[h.tone].bg}`}
                                >
                                  <div className="font-semibold text-ink">
                                    {h.chapterTitle} · ¶{h.paragraphIdx + 1}
                                  </div>
                                  <p className="mt-1 line-clamp-2 text-[#2C4656]">
                                    &ldquo;{h.snippet}...&rdquo;
                                  </p>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                        );
                      })()}

                      {sidebarTab === "community" && (
                        <div className="flex flex-1 flex-col overflow-hidden">
                          <form
                            onSubmit={(e) => void handleCommunityPostSubmit(e)}
                            className="space-y-2.5 border-b border-hairline bg-white p-3.5"
                          >
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={() => setPostKind("book-comment")}
                                className={`rounded-md py-1.5 text-[11px] font-semibold ${
                                  postKind === "book-comment"
                                    ? "bg-ink text-white"
                                    : "bg-paper text-[#466070]"
                                }`}
                              >
                                Share Thought
                              </button>
                              <button
                                type="button"
                                onClick={() => setPostKind("book-question")}
                                className={`rounded-md py-1.5 text-[11px] font-semibold ${
                                  postKind === "book-question"
                                    ? "bg-copper text-white"
                                    : "bg-paper text-[#466070]"
                                }`}
                              >
                                Ask Question
                              </button>
                            </div>
                            <input
                              type="text"
                              maxLength={48}
                              value={postAuthor}
                              onChange={(e) => setPostAuthor(e.target.value)}
                              placeholder="Name (optional, blank = Anonymous)"
                              className="w-full rounded-lg border border-hairline bg-paper px-2.5 py-1.5 text-xs text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
                            />
                            <textarea
                              rows={2}
                              required
                              maxLength={300}
                              value={postBody}
                              onChange={(e) => setPostBody(e.target.value)}
                              placeholder={
                                postKind === "book-question"
                                  ? "Ask a question about this book or chapter..."
                                  : "What stood out to you in this book?"
                              }
                              className="w-full rounded-lg border border-hairline bg-paper px-2.5 py-2 text-xs text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <Link
                                href="/community"
                                onClick={() => setReaderOpen(false)}
                                className="text-[11px] font-semibold text-copper hover:underline"
                              >
                                Full Q&amp;A Board
                              </Link>
                              <button
                                type="submit"
                                disabled={postingCommunity}
                                className="btn-ink inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs font-semibold disabled:opacity-60"
                              >
                                <Send className="h-3 w-3" />
                                <span>{postingCommunity ? "..." : "Post"}</span>
                              </button>
                            </div>
                          </form>

                          <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
                            {loadingPosts ? (
                              <p className="text-center text-xs text-[#546E7E]">
                                Loading discussion...
                              </p>
                            ) : bookPosts.length === 0 ? (
                              <p className="rounded-lg bg-white p-4 text-center text-xs text-[#546E7E]">
                                No comments or questions on this book yet. Share
                                the first one above!
                              </p>
                            ) : (
                              bookPosts.map((post) => (
                                <div
                                  key={post.id}
                                  className="space-y-2 rounded-lg border border-hairline bg-white p-3 text-xs"
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        post.kind === "book-question"
                                          ? "bg-copper/12 text-copper"
                                          : "bg-paper text-ink"
                                      }`}
                                    >
                                      {post.kind === "book-question" ? (
                                        <HelpCircle className="h-2.5 w-2.5" />
                                      ) : (
                                        <MessageSquare className="h-2.5 w-2.5" />
                                      )}
                                      {post.kind === "book-question"
                                        ? "Question"
                                        : "Thought"}
                                    </span>
                                    <span className="text-[11px] text-[#546E7E]">
                                      {post.authorName || "Anonymous"}
                                    </span>
                                  </div>
                                  <p className="leading-relaxed text-ink">
                                    {post.body}
                                  </p>

                                  {post.replies.length > 0 && (
                                    <div className="space-y-1.5 border-l-2 border-hairline pl-2.5">
                                      {post.replies.map((r) => (
                                        <div
                                          key={r.id}
                                          className="rounded bg-paper/80 px-2 py-1.5"
                                        >
                                          <span className="font-semibold text-ink">
                                            {r.authorName || "Anonymous"}:{" "}
                                          </span>
                                          <span className="text-[#2C4656]">
                                            {r.body}
                                          </span>
                                        </div>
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
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-copper hover:underline"
                                  >
                                    <Reply className="h-3 w-3" />
                                    <span>
                                      {replyOpenId === post.id
                                        ? "Cancel"
                                        : `Reply (${post.replies.length})`}
                                    </span>
                                  </button>

                                  {replyOpenId === post.id && (
                                    <form
                                      onSubmit={(e) =>
                                        void handleCommunityReplySubmit(e, post.id)
                                      }
                                      className="space-y-1.5 pt-1"
                                    >
                                      <input
                                        type="text"
                                        maxLength={48}
                                        value={replyAuthor}
                                        onChange={(e) =>
                                          setReplyAuthor(e.target.value)
                                        }
                                        placeholder="Name (optional)"
                                        className="w-full rounded border border-hairline bg-paper px-2 py-1 text-[11px]"
                                      />
                                      <div className="flex gap-1">
                                        <input
                                          type="text"
                                          required
                                          maxLength={300}
                                          value={replyBody}
                                          onChange={(e) =>
                                            setReplyBody(e.target.value)
                                          }
                                          placeholder="Write a reply..."
                                          className="flex-1 rounded border border-hairline bg-paper px-2 py-1 text-[11px]"
                                        />
                                        <button
                                          type="submit"
                                          disabled={replying}
                                          className="btn-ink rounded px-2.5 py-1 text-[11px] font-semibold"
                                        >
                                          Send
                                        </button>
                                      </div>
                                    </form>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </aside>
                  )}

                  {/* Chapter Prose Pane with Interactive Line Spot, Highlighting & Personal Notes */}
                  <div
                    className={`flex min-h-0 flex-col overflow-hidden transition-colors duration-200 ${
                      nightMode ? "bg-[#12141B] text-[#E7E4DC]" : "bg-white"
                    } ${sidebarOpen ? "" : "lg:col-span-2"}`}
                  >
                    <div
                      ref={scrollPaneRef}
                      className="flex-1 overflow-y-auto px-4 py-6 sm:px-10 sm:py-8"
                    >
                      {currentChapter && (
                        <article
                          key={`${activeBookId}-${currentChapter.id}`}
                          className={`animate-pan-content reading-prose mx-auto max-w-[44rem] ${SIZE_CLASSES[fontSize]} ${
                            serifMode ? "prose-serif" : ""
                          } ${nightMode ? "reading-prose-dark" : ""}`}
                        >
                          <div className="mb-6 border-b border-hairline pb-4">
                            <p className="font-sans text-xs font-semibold tabular-nums text-copper">
                              {activeBookMeta.title} · Page{" "}
                              {currentChapter.startPage}
                            </p>
                            <h1 className="!my-1 font-heading text-2xl font-semibold text-ink sm:text-[1.85rem]">
                              {currentChapter.title}
                            </h1>
                            <p className="font-sans mt-2 text-xs text-[#546E7E]">
                              Tap any paragraph to mark where you stopped,
                              highlight it, or add a personal note.
                            </p>
                          </div>

                          <div className="space-y-3">
                            {currentChapter.paragraphs.map((para, pIdx) => {
                              const pKey = `${activeBookId}:${chapterIdx}:${pIdx}`;
                              const hl = highlights[pKey];
                              const note = notes[pKey];
                              const isSpot =
                                activeBookSpot?.chapterIdx === chapterIdx &&
                                activeBookSpot?.paragraphIdx === pIdx;
                              const isSelected = activeParaIdx === pIdx;

                              return (
                                <div
                                  key={pIdx}
                                  id={`egw-para-${pIdx}`}
                                  className={`group rounded-lg px-3 py-2 transition ${
                                    hl
                                      ? HIGHLIGHT_STYLES[hl.tone].bg
                                      : isSelected
                                      ? "bg-paper/80"
                                      : "hover:bg-paper/45"
                                  }`}
                                >
                                  {isSpot && (
                                    <div className="font-sans mb-1.5 inline-flex items-center gap-1 rounded-full bg-copper px-2.5 py-0.5 text-[11px] font-semibold text-white">
                                      <MapPin className="h-3 w-3" />
                                      <span>
                                        Your Saved Reading Spot (Paragraph{" "}
                                        {pIdx + 1})
                                      </span>
                                    </div>
                                  )}

                                  <p
                                    onClick={() =>
                                      setActiveParaIdx(isSelected ? null : pIdx)
                                    }
                                    className="!mb-0 cursor-pointer"
                                  >
                                    {renderHighlightedParagraph(
                                      para,
                                      inBookQuery
                                    )}
                                  </p>

                                  {/* Inline Personal Note Display */}
                                  {note && editingNoteIdx !== pIdx && (
                                    <div className="font-sans mt-2.5 flex items-start justify-between gap-2 rounded-lg border border-hairline bg-white/90 px-3 py-2 text-xs text-[#2C4656]">
                                      <div className="flex items-start gap-2">
                                        <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-copper" />
                                        <div>
                                          <span className="font-semibold text-ink">
                                            Your Note:{" "}
                                          </span>
                                          {note.note}
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingNoteIdx(pIdx);
                                          setNoteDraft(note.note);
                                        }}
                                        className="shrink-0 font-semibold text-copper hover:underline"
                                      >
                                        Edit
                                      </button>
                                    </div>
                                  )}

                                  {/* Interactive Paragraph Action Bar */}
                                  {isSelected && (
                                    <div className="font-sans mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-hairline/70 pt-2 text-xs">
                                      <button
                                        type="button"
                                        onClick={() => markLineSpot(pIdx, para)}
                                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                                          isSpot
                                            ? "bg-copper text-white"
                                            : "bg-white text-ink shadow-sm hover:bg-well"
                                        }`}
                                      >
                                        <MapPin className="h-3 w-3" />
                                        <span>
                                          {isSpot
                                            ? "Spot Saved"
                                            : "Mark Where I Stopped"}
                                        </span>
                                      </button>

                                      <div className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 shadow-sm">
                                        <Highlighter className="h-3 w-3 text-[#546E7E]" />
                                        {(
                                          ["copper", "sage", "sky"] as HighlightTone[]
                                        ).map((tone) => (
                                          <button
                                            key={tone}
                                            type="button"
                                            onClick={() =>
                                              setParagraphHighlight(
                                                pIdx,
                                                para,
                                                hl?.tone === tone ? null : tone
                                              )
                                            }
                                            title={`Highlight ${HIGHLIGHT_STYLES[tone].label}`}
                                            className={`h-4 w-4 rounded-full border ${
                                              HIGHLIGHT_STYLES[tone].dot
                                            } ${
                                              hl?.tone === tone
                                                ? "ring-2 ring-ink ring-offset-1"
                                                : "border-black/15"
                                            }`}
                                          />
                                        ))}
                                        {hl && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setParagraphHighlight(
                                                pIdx,
                                                para,
                                                null
                                              )
                                            }
                                            className="ml-1 text-[11px] font-semibold text-[#546E7E] hover:text-ink"
                                          >
                                            Clear
                                          </button>
                                        )}
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingNoteIdx(pIdx);
                                          setNoteDraft(note?.note || "");
                                        }}
                                        className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-semibold text-ink shadow-sm hover:bg-well"
                                      >
                                        <StickyNote className="h-3 w-3 text-copper" />
                                        <span>
                                          {note ? "Edit Note" : "Add Note"}
                                        </span>
                                      </button>

                                      <button
                                        type="button"
                                        disabled={
                                          sharingParaKey === pKey ||
                                          sharedParaKeys.includes(pKey)
                                        }
                                        onClick={() =>
                                          void shareHighlightToGroup(pIdx, para)
                                        }
                                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold shadow-sm transition ${
                                          sharedParaKeys.includes(pKey)
                                            ? "bg-emerald-700 text-white"
                                            : "bg-[#0A0B0E] text-[#F2A154] hover:bg-[#B8281E] hover:text-white"
                                        }`}
                                      >
                                        <Share2 className="h-3 w-3" />
                                        <span>
                                          {sharedParaKeys.includes(pKey)
                                            ? "Shared to Group"
                                            : sharingParaKey === pKey
                                              ? "Sharing..."
                                              : "Share to Group"}
                                        </span>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          setStoryPayload({
                                            eyebrow: "Ellen G. White Highlight",
                                            quote: para.slice(0, 260),
                                            attribution: `${activeBookMeta.title} · ${currentChapter.title}`,
                                          })
                                        }
                                        className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-semibold text-[#B8281E] shadow-sm transition hover:bg-[#B8281E] hover:text-white"
                                      >
                                        <ImageIcon className="h-3 w-3" />
                                        <span>Story Card</span>
                                      </button>
                                    </div>
                                  )}

                                  {/* Inline Note Editor */}
                                  {editingNoteIdx === pIdx && (
                                    <div className="font-sans mt-2.5 space-y-2 rounded-lg border border-hairline bg-white p-3">
                                      <textarea
                                        rows={2}
                                        value={noteDraft}
                                        onChange={(e) =>
                                          setNoteDraft(e.target.value)
                                        }
                                        placeholder="Write a personal note or takeaway for this paragraph..."
                                        className="w-full rounded-md border border-hairline bg-paper px-2.5 py-2 text-xs text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
                                      />
                                      <div className="flex justify-end gap-2">
                                        <button
                                          type="button"
                                          onClick={() => setEditingNoteIdx(null)}
                                          className="btn-outline rounded-md px-3 py-1 text-xs font-semibold"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            saveParagraphNote(pIdx, para)
                                          }
                                          className="btn-ink rounded-md px-3 py-1 text-xs font-semibold"
                                        >
                                          Save Note
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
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
                        disabled={
                          chapterIdx >= activeBookData.chapters.length - 1
                        }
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

      <StoryCardModal
        payload={storyPayload}
        onClose={() => setStoryPayload(null)}
      />
    </div>
  );
}
