"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";
import type { CommunityPost } from "@/lib/storage";
import { useUI } from "./ToastProvider";

interface StudyInteractivePanelProps {
  studyId: string;
  studyTitle: string;
  iceBreaker: string;
  keyPoints: string[];
  initialIcebreakerPosts: CommunityPost[];
}

export function StudyInteractivePanel({
  studyId,
  studyTitle,
  iceBreaker,
  keyPoints,
  initialIcebreakerPosts,
}: StudyInteractivePanelProps) {
  const { showToast } = useUI();
  const storageKey = `ya_study_checked_${studyId}`;

  const [checked, setChecked] = useState<number[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>(initialIcebreakerPosts);
  const [author, setAuthor] = useState("");
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) setChecked(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, [storageKey]);

  const togglePoint = (idx: number) => {
    setChecked((prev) => {
      const next = prev.includes(idx)
        ? prev.filter((i) => i !== idx)
        : [...prev, idx];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  async function handleIcebreakerSubmit(e: FormEvent) {
    e.preventDefault();
    if (answer.trim().length < 2 || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "study-icebreaker",
          contextId: studyId,
          contextLabel: studyTitle,
          promptQuestion: iceBreaker,
          authorName: author.trim() || null,
          body: answer.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not share your response.", "amber");
        return;
      }
      setPosts((prev) => [data.post as CommunityPost, ...prev]);
      setAnswer("");
      showToast("Ice breaker response shared!", "success");
    } catch {
      showToast("Network error while sharing.", "amber");
    } finally {
      setSubmitting(false);
    }
  }

  const pct =
    keyPoints.length > 0
      ? Math.round((checked.length / keyPoints.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Interactive Key Takeaways Cards (Larger, Tactile, Checkable!) */}
      <section className="editorial-card p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline pb-4">
          <div>
            <p className="text-xs font-semibold text-copper">
              Interactive Study Takeaways
            </p>
            <h2 className="font-heading mt-1 text-2xl font-semibold text-ink">
              Key Points Discussed
            </h2>
            <p className="mt-1 text-sm text-[#466070]">
              Tap each takeaway as you reflect on it or apply it this week.
            </p>
          </div>
          <div className="flex items-center gap-2.5 text-xs font-semibold tabular-nums text-ink">
            <span>
              {checked.length}/{keyPoints.length} reflected
            </span>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-well">
              <div
                className="h-full rounded-full bg-copper transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5">
          {keyPoints.map((pt, idx) => {
            const isDone = checked.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => togglePoint(idx)}
                className={`group flex w-full items-start gap-4 rounded-xl border p-4 text-left transition sm:p-5 ${
                  isDone
                    ? "border-emerald-700/35 bg-emerald-50/70"
                    : "border-hairline bg-paper/65 hover:border-copper hover:bg-white"
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-700" />
                  ) : (
                    <Circle className="h-6 w-6 text-[#6C8494] group-hover:text-copper" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold uppercase tracking-wide text-copper tabular-nums">
                    Takeaway 0{idx + 1}
                  </span>
                  <p
                    className={`mt-1 text-base leading-relaxed sm:text-[17px] ${
                      isDone
                        ? "font-medium text-emerald-950"
                        : "font-medium text-ink"
                    }`}
                  >
                    {pt}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Ice Breaker Prompt & Live Responses */}
      <section className="editorial-card border-l-4 border-copper p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-copper">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Conversation Starter</span>
            </p>
            <h2 className="font-heading mt-1 text-2xl font-semibold text-ink">
              Ice Breaker
            </h2>
          </div>
          <Link
            href="/community"
            className="text-xs font-semibold text-ink underline decoration-hairline underline-offset-4 hover:text-copper"
          >
            See all community answers
          </Link>
        </div>

        <blockquote className="mt-4 rounded-xl bg-[#FBF0EA] px-5 py-4 font-heading text-lg font-medium leading-snug text-ink sm:text-xl">
          &ldquo;{iceBreaker}&rdquo;
        </blockquote>

        <form
          onSubmit={(e) => void handleIcebreakerSubmit(e)}
          className="mt-5 space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[0.38fr_0.62fr]">
            <input
              type="text"
              maxLength={48}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Name (optional, blank = Anonymous)"
              className="rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                maxLength={300}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Share your honest answer to this ice breaker..."
                className="flex-1 rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-copper inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? "..." : "Share"}</span>
              </button>
            </div>
          </div>
        </form>

        {posts.length > 0 && (
          <div className="mt-5 space-y-2.5 border-t border-hairline pt-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#546E7E]">
              <MessageCircle className="h-3.5 w-3.5 text-copper" />
              <span>Community Ice Breaker Responses ({posts.length})</span>
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {posts.map((p) => (
                <div
                  key={p.id}
                  className="rounded-lg border border-hairline bg-paper/70 px-4 py-3 text-sm"
                >
                  <p className="leading-relaxed text-ink">&ldquo;{p.body}&rdquo;</p>
                  <p className="mt-1.5 text-xs font-medium text-[#546E7E]">
                    {p.authorName || "Anonymous"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
