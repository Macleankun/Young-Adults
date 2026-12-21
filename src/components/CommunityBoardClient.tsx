"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookOpen,
  HelpCircle,
  MessageSquare,
  Reply,
  Search,
  Send,
  Sparkles,
  Sun,
} from "lucide-react";
import type { CommunityPost, CommunityPostKind } from "@/lib/storage";
import { useUI } from "./ToastProvider";

const BOARD_FILTERS: {
  id: "all" | CommunityPostKind;
  label: string;
}[] = [
  { id: "all", label: "Everything" },
  { id: "ss-reflection", label: "Sabbath School Answers" },
  { id: "book-question", label: "Book Questions" },
  { id: "book-comment", label: "Book Thoughts" },
  { id: "study-icebreaker", label: "Bible Study Icebreakers" },
];

const KIND_META: Record<
  CommunityPostKind,
  { label: string; colorClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  "ss-reflection": {
    label: "Sabbath School Answer",
    colorClass: "bg-copper/12 text-copper",
    icon: Sun,
  },
  "book-question": {
    label: "EGW Book Question",
    colorClass: "bg-spruce/10 text-ink",
    icon: HelpCircle,
  },
  "book-comment": {
    label: "EGW Book Thought",
    colorClass: "bg-emerald-50 text-emerald-800",
    icon: BookOpen,
  },
  "study-icebreaker": {
    label: "Bible Study Icebreaker",
    colorClass: "bg-well text-ink",
    icon: Sparkles,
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

  // New question / thought composer
  const [newKind, setNewKind] = useState<CommunityPostKind>("book-question");
  const [newTopic, setNewTopic] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newBody, setNewBody] = useState("");
  const [posting, setPosting] = useState(false);

  // Reply composer state per post
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replying, setReplying] = useState(false);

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
          contextId: label.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50) || "general",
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
      const res = await fetch(`/api/community/${encodeURIComponent(parentId)}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: replyAuthor.trim() || null,
          body: replyBody.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not post reply.", "amber");
        return;
      }
      setPosts((prev) =>
        prev.map((p) =>
          p.id === parentId ? { ...p, replies: [...p.replies, data.reply] } : p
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
    <div className="space-y-10">
      {/* Ask or Share Composer */}
      <section className="editorial-card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <h2 className="font-heading text-xl font-semibold text-ink">
              Start a Conversation or Ask a Question
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
              Post anonymously or with your name. Everyone in the group can read
              and reply.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/sabbath-school"
              className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
            >
              <Sun className="h-3.5 w-3.5 text-copper" />
              <span>Sabbath School</span>
            </Link>
            <Link
              href="/library"
              className="btn-outline inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
            >
              <BookOpen className="h-3.5 w-3.5 text-copper" />
              <span>EGW Library</span>
            </Link>
          </div>
        </div>

        <form onSubmit={handleCreatePost} className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["book-question", "Ask a Question"],
                ["book-comment", "Share a Book Thought"],
                ["ss-reflection", "Sabbath School Reflection"],
              ] as [CommunityPostKind, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setNewKind(k)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  newKind === k
                    ? "bg-ink text-white"
                    : "bg-paper text-[#466070] hover:bg-well hover:text-ink"
                }`}
              >
                {label}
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
              className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              maxLength={48}
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              placeholder="Your name (leave blank to post anonymously)"
              className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
            />
          </div>

          <textarea
            rows={3}
            required
            maxLength={320}
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            placeholder="Write your question, thought, or answer..."
            className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-3 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#546E7E]">
              Anonymous uploads are welcome. Keep discussions kind and rooted in
              Scripture.
            </span>
            <button
              type="submit"
              disabled={posting}
              className="btn-copper inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs font-semibold disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{posting ? "Posting..." : "Post to Board"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {BOARD_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                filter === f.id
                  ? "bg-ink text-white"
                  : "bg-white text-[#466070] shadow-sm hover:bg-well hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C8494]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search answers, books, questions..."
            className="w-full rounded-lg border border-hairline bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {/* Feed of Posts & Replies */}
      {filtered.length === 0 ? (
        <div className="editorial-card flex flex-col items-center gap-3 p-10 text-center">
          <MessageSquare className="h-8 w-8 text-copper/70" />
          <p className="font-heading text-lg font-semibold text-ink">
            No posts here yet
          </p>
          <p className="max-w-md text-sm text-[#466070]">
            Be the first to answer a Sabbath School reflection question, share
            what stood out to you in an Ellen G. White book, or ask a question
            above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {filtered.map((post) => {
            const meta = KIND_META[post.kind] || KIND_META["book-comment"];
            const Icon = meta.icon;
            const isReplyingHere = replyOpenId === post.id;

            return (
              <article key={post.id} className="editorial-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${meta.colorClass}`}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{meta.label}</span>
                    </span>
                    <span className="font-semibold text-ink">
                      {post.contextLabel}
                    </span>
                  </div>
                  <span className="tabular-nums text-[#546E7E]">
                    {post.authorName || "Anonymous"} ·{" "}
                    {new Date(post.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                {post.promptQuestion && (
                  <p className="mt-3 rounded-lg border-l-2 border-copper bg-paper/80 px-3.5 py-2 text-xs font-semibold text-[#3C5565]">
                    Question: {post.promptQuestion}
                  </p>
                )}

                <p className="mt-3 text-[15px] leading-relaxed text-ink">
                  {post.body}
                </p>

                {/* Replies Thread */}
                {post.replies.length > 0 && (
                  <div className="mt-4 space-y-2.5 border-l-2 border-hairline pl-4">
                    {post.replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-lg bg-paper/75 px-3.5 py-2.5 text-sm"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs text-[#546E7E]">
                          <span className="font-semibold text-ink">
                            {rep.authorName || "Anonymous"}
                          </span>
                          <span className="tabular-nums">
                            {new Date(rep.createdAt).toLocaleDateString(
                              undefined,
                              { month: "short", day: "numeric" }
                            )}
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-[#2C4656]">
                          {rep.body}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply Toggle & Inline Form */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                  <span className="text-xs text-[#546E7E]">
                    {post.replies.length}{" "}
                    {post.replies.length === 1 ? "reply" : "replies"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setReplyOpenId(isReplyingHere ? null : post.id)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-well"
                  >
                    <Reply className="h-3.5 w-3.5 text-copper" />
                    <span>{isReplyingHere ? "Cancel" : "Reply / Answer"}</span>
                  </button>
                </div>

                {isReplyingHere && (
                  <form
                    onSubmit={(e) => void handleReplySubmit(e, post.id)}
                    className="mt-3 space-y-2.5 rounded-xl bg-paper p-3.5"
                  >
                    <input
                      type="text"
                      maxLength={48}
                      value={replyAuthor}
                      onChange={(e) => setReplyAuthor(e.target.value)}
                      placeholder="Your name (optional, blank = Anonymous)"
                      className="w-full rounded-lg border border-hairline bg-white px-3 py-2 text-xs text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
                    />
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        required
                        maxLength={320}
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder="Write your reply or answer..."
                        className="flex-1 rounded-lg border border-hairline bg-white px-3 py-2 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={replying}
                        className="btn-ink inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold disabled:opacity-60"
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
