"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BookOpen,
  Flame,
  HandHeart,
  HelpCircle,
  Highlighter,
  Lightbulb,
  Lock,
  MessageSquare,
  Plus,
  Reply,
  Search,
  Send,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import type {
  CommunityPost,
  CommunityPostKind,
  CommunityReactionType,
} from "@/lib/storage";
import { useUI } from "./ToastProvider";

const REACT_STORAGE_KEY = "ya_community_reactions_v1";

const REACTION_BUTTONS: {
  id: CommunityReactionType;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "amen", label: "Amen", Icon: Flame },
  { id: "insight", label: "Great Point", Icon: Lightbulb },
  { id: "praying", label: "Praying", Icon: HandHeart },
];

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

const BOARD_FILTERS: {
  id: "all" | CommunityPostKind;
  label: string;
}[] = [
  { id: "all", label: "Everything" },
  { id: "ss-reflection", label: "Sabbath School" },
  { id: "book-highlight", label: "Shared Highlights" },
  { id: "book-question", label: "Book Questions" },
  { id: "book-comment", label: "Book Thoughts" },
  { id: "study-icebreaker", label: "Ice Breakers" },
  { id: "burden-basket", label: "Burden Basket" },
];

const KIND_META: Record<
  CommunityPostKind,
  {
    label: string;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  "ss-reflection": {
    label: "Sabbath School Answer",
    accent: "text-[#B8281E]",
    icon: Sun,
  },
  "book-highlight": {
    label: "Shared EGW Highlight",
    accent: "text-[#B8281E]",
    icon: Highlighter,
  },
  "book-question": {
    label: "EGW Book Question",
    accent: "text-[#111215]",
    icon: HelpCircle,
  },
  "book-comment": {
    label: "EGW Book Thought",
    accent: "text-emerald-800",
    icon: BookOpen,
  },
  "study-icebreaker": {
    label: "Bible Study Icebreaker",
    accent: "text-[#52555D]",
    icon: Sparkles,
  },
  "burden-basket": {
    label: "Anonymous Burden Slip",
    accent: "text-[#981F17]",
    icon: Lock,
  },
};

export function CommunityBoardClient({
  initialPosts,
}: {
  initialPosts: CommunityPost[];
}) {
  const { showToast } = useUI();
  const [posts, setPosts] = useState<CommunityPost[]>(initialPosts);
  const [filter, setFilter] = useState<"all" | CommunityPostKind>("all");
  const [search, setSearch] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);

  const [newKind, setNewKind] = useState<CommunityPostKind>("book-question");
  const [newTopic, setNewTopic] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newBody, setNewBody] = useState("");
  const [posting, setPosting] = useState(false);

  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);
  const [reactedKeys, setReactedKeys] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(REACT_STORAGE_KEY);
      if (saved) setReactedKeys(JSON.parse(saved) as string[]);
    } catch {
      // ignore
    }
  }, []);

  // Auto-refresh board posts, replies & reactions every 30s while tab is active
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/community", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { posts?: CommunityPost[] };
        if (Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
      } catch {
        // ignore background poll error
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  async function handleReact(postId: string, rx: CommunityReactionType) {
    const key = `${postId}:${rx}`;
    if (reactedKeys.includes(key)) return;
    const nextKeys = [...reactedKeys, key];
    setReactedKeys(nextKeys);
    try {
      window.localStorage.setItem(REACT_STORAGE_KEY, JSON.stringify(nextKeys));
    } catch {
      // ignore
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const cur = p.reactions || { amen: 0, insight: 0, praying: 0 };
        return { ...p, reactions: { ...cur, [rx]: cur[rx] + 1 } };
      })
    );

    try {
      await fetch(`/api/community/${encodeURIComponent(postId)}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reaction: rx }),
      });
    } catch {
      // optimistic UI already applied
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (filter !== "all" && post.kind !== filter) return false;
      if (!q) return true;
      const hay = `${post.contextLabel} ${post.promptQuestion || ""} ${post.body} ${post.authorName || "anonymous"} ${post.replies.map((r) => r.body).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, filter, search]);

  async function handleCreatePost(e: FormEvent) {
    e.preventDefault();
    if (newBody.trim().length < 2 || posting) return;
    setPosting(true);
    try {
      const label = newTopic.trim() || "General Study Discussion";
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: newKind,
          contextId:
            label
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .slice(0, 50) || "general",
          contextLabel: label,
          authorName: newAuthor.trim() || null,
          body: newBody.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not post right now.", "amber");
        return;
      }
      setPosts((prev) => [data.post as CommunityPost, ...prev]);
      setNewTopic("");
      setNewBody("");
      setComposerOpen(false);
      showToast("Posted to the Community Board!", "success");
    } catch {
      showToast("Network error while posting.", "amber");
    } finally {
      setPosting(false);
    }
  }

  async function handleReplySubmit(e: FormEvent, parentId: string) {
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
      setPosts((prev) =>
        prev.map((p) =>
          p.id === parentId
            ? { ...p, replies: [...p.replies, data.reply] }
            : p
        )
      );
      setReplyBody("");
      setReplyAuthor("");
      setReplyOpenId(null);
      showToast("Reply added to the thread!", "success");
    } catch {
      showToast("Network error while replying.", "amber");
    } finally {
      setReplying(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Top Action + Underlined Filter Strip */}
      <div className="flex flex-col gap-5 border-b border-[#D5D1C8] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-6 overflow-x-auto">
          {BOARD_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`relative shrink-0 whitespace-nowrap pb-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
                  active
                    ? "text-[#111215]"
                    : "text-[#6D7078] hover:text-[#111215]"
                }`}
              >
                {f.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#B8281E]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6D7078]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search threads..."
              className="w-full border border-[#D5D1C8] bg-white py-2 pl-9 pr-3 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="btn-copper inline-flex h-10 shrink-0 items-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em]"
          >
            {composerOpen ? (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>New Post</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Clean Composer */}
      {composerOpen && (
        <section className="animate-pan-content border-l-4 border-[#B8281E] bg-white p-6 sm:p-7">
          <h2 className="font-display text-2xl font-extrabold uppercase italic text-[#111215]">
            Start a Conversation or Ask a Question
          </h2>
          <p className="mt-1 text-sm text-[#52555D]">
            Post anonymously or with your name. Everyone in the group can read
            and reply.
          </p>

          <form onSubmit={handleCreatePost} className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-5 border-b border-[#E6E3DC] pb-3">
              {(
                [
                  ["book-question", "Ask a Question"],
                  ["book-comment", "Book Thought"],
                  ["ss-reflection", "Sabbath School Reflection"],
                ] as [CommunityPostKind, string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setNewKind(k)}
                  className={`relative pb-1 text-xs font-bold uppercase tracking-[0.1em] transition ${
                    newKind === k
                      ? "text-[#111215]"
                      : "text-[#6D7078] hover:text-[#111215]"
                  }`}
                >
                  {label}
                  {newKind === k && (
                    <span className="absolute inset-x-0 -bottom-3 h-[2px] bg-[#B8281E]" />
                  )}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                maxLength={70}
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Book, chapter, or lesson topic (e.g. Steps to Christ Ch. 3)"
                className="w-full border border-[#D5D1C8] bg-[#F6F2EB] px-3.5 py-2.5 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                maxLength={48}
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                placeholder="Your name (leave blank to post anonymously)"
                className="w-full border border-[#D5D1C8] bg-[#F6F2EB] px-3.5 py-2.5 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:bg-white focus:outline-none"
              />
            </div>

            <textarea
              rows={3}
              required
              maxLength={320}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Write your question, thought, or answer..."
              className="w-full border border-[#D5D1C8] bg-[#F6F2EB] px-3.5 py-3 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:bg-white focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#6D7078]">
                Anonymous posts welcome. Keep discussions kind and rooted in
                Scripture.
              </span>
              <button
                type="submit"
                disabled={posting}
                className="btn-copper inline-flex h-10 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.1em] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{posting ? "Posting..." : "Post to Board"}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Open Broadsheet Thread Ledger (Zero Puffy Card Clutter) */}
      {filtered.length === 0 ? (
        <div className="border border-[#D5D1C8] bg-white p-12 text-center">
          <MessageSquare className="mx-auto h-8 w-8 text-[#B8281E]" />
          <p className="font-display mt-3 text-2xl font-extrabold uppercase italic text-[#111215]">
            No posts here yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#52555D]">
            Be the first to answer a Sabbath School reflection, share what stood
            out in an Ellen G. White book, or ask a question.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#D5D1C8] border-b border-[#D5D1C8]">
          {filtered.map((post) => {
            const meta = KIND_META[post.kind] || KIND_META["book-comment"];
            const Icon = meta.icon;
            const isReplyingHere = replyOpenId === post.id;

            return (
              <article key={post.id} className="py-7 first:pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 ${meta.accent}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{meta.label}</span>
                    </span>
                    <span className="text-[#C5C1B8]">/</span>
                    <span className="text-[#111215]">{post.contextLabel}</span>
                  </div>
                  <span className="tabular-nums text-[#6D7078]">
                    {post.authorName || "Anonymous"} ·{" "}
                    {formatShortDate(post.createdAt)}
                  </span>
                </div>

                {post.promptQuestion && (
                  <p className="mt-3 border-l-2 border-[#B8281E] pl-3.5 text-xs font-semibold text-[#52555D]">
                    Question: {post.promptQuestion}
                  </p>
                )}

                <p className="mt-3 max-w-3xl font-serif text-lg leading-relaxed text-[#111215]">
                  {post.body}
                </p>

                {post.replies.length > 0 && (
                  <div className="mt-4 space-y-2.5 border-l-2 border-[#D5D1C8] pl-5">
                    {post.replies.map((rep) => (
                      <div key={rep.id} className="py-1 text-sm">
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#6D7078]">
                          <span className="text-[#111215]">
                            {rep.authorName || "Anonymous"}
                          </span>
                          <span>·</span>
                          <span className="tabular-nums">
                            {formatShortDate(rep.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-[#33363D]">
                          {rep.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    {REACTION_BUTTONS.map(({ id: rxId, label, Icon: RxIcon }) => {
                      const count = post.reactions?.[rxId] ?? 0;
                      const active = reactedKeys.includes(`${post.id}:${rxId}`);
                      return (
                        <button
                          key={rxId}
                          type="button"
                          disabled={active}
                          onClick={() => void handleReact(post.id, rxId)}
                          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] transition ${
                            active
                              ? "border-[#B8281E] bg-[#B8281E]/10 text-[#B8281E]"
                              : "border-[#D5D1C8] bg-white text-[#52555D] hover:border-[#111215] hover:text-[#111215]"
                          }`}
                        >
                          <RxIcon className="h-3 w-3" />
                          <span>{label}</span>
                          {count > 0 && (
                            <span className="tabular-nums">({count})</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-[#6D7078]">
                      {post.replies.length}{" "}
                      {post.replies.length === 1 ? "reply" : "replies"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setReplyOpenId(isReplyingHere ? null : post.id)
                      }
                      className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.1em] text-[#111215] transition hover:text-[#B8281E]"
                    >
                      <Reply className="h-3.5 w-3.5 text-[#B8281E]" />
                      <span>{isReplyingHere ? "Cancel" : "Reply"}</span>
                    </button>
                  </div>
                </div>

                {isReplyingHere && (
                  <form
                    onSubmit={(e) => void handleReplySubmit(e, post.id)}
                    className="animate-pan-content mt-4 space-y-2.5 border border-[#D5D1C8] bg-white p-4"
                  >
                    <input
                      type="text"
                      maxLength={48}
                      value={replyAuthor}
                      onChange={(e) => setReplyAuthor(e.target.value)}
                      placeholder="Your name (optional, blank = Anonymous)"
                      className="w-full border border-[#D5D1C8] bg-[#F6F2EB] px-3 py-2 text-xs text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:bg-white focus:outline-none"
                    />
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        required
                        maxLength={320}
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder="Write your reply or answer..."
                        className="flex-1 border border-[#D5D1C8] bg-[#F6F2EB] px-3 py-2 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={replying}
                        className="btn-ink inline-flex h-9 items-center justify-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{replying ? "Sending..." : "Reply"}</span>
                      </button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
