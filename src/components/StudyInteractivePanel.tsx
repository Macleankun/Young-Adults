"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  HelpCircle,
  Image as ImageIcon,
  MessageCircle,
  Quote,
  Send,
  Share2,
  Sparkles,
} from "lucide-react";
import type { CommunityPost } from "@/lib/storage";
import { StoryCardModal, type StoryCardPayload } from "./StoryCardModal";
import { useUI } from "./ToastProvider";

interface StudyInteractivePanelProps {
  studyId: string;
  studyTitle: string;
  iceBreaker: string;
  extraIceBreakers?: string[];
  keyPoints: string[];
  discussionQuestions?: string[];
  memorableQuotes?: string[];
  initialIcebreakerPosts: CommunityPost[];
}

export function StudyInteractivePanel({
  studyId,
  studyTitle,
  iceBreaker,
  extraIceBreakers,
  keyPoints,
  discussionQuestions,
  memorableQuotes,
  initialIcebreakerPosts,
}: StudyInteractivePanelProps) {
  const { showToast } = useUI();
  const storageKey = `ya_study_checked_${studyId}`;

  const [checked, setChecked] = useState<number[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>(initialIcebreakerPosts);
  const [author, setAuthor] = useState("");
  const [answer, setAnswer] = useState("");
  const [activePrompt, setActivePrompt] = useState(iceBreaker);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [storyPayload, setStoryPayload] = useState<StoryCardPayload | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const handleCopyQuote = (quote: string, idx: number) => {
    const shareText = `${quote}\n— ${studyTitle} (Lilongwe Central SDA Young Adults)`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(shareText);
    }
    setCopiedIdx(idx);
    showToast("Quote copied to clipboard!", "success");
    window.setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 2000);
  };

  const handleWhatsAppQuote = (quote: string) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const text = `${quote}\n\nFrom our LCC Young Adults Bible Study "${studyTitle}":\n${origin}/studies/${studyId}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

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
          promptQuestion: activePrompt,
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
      showToast("Response shared to the study board!", "success");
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
    <div className="w-full">
      {/* Light Editorial Band: Interactive Key Takeaways + Live Ice Breaker */}
      <section className="w-full bg-[#F6F2EB] py-14 text-[#111215] sm:py-20">
        <div className="mx-auto max-w-[1180px] space-y-14 px-5 sm:px-8">
          {/* Takeaways Checklist (Open Architectural Ledger, No Puffy Boxes) */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#111215]/15 pb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B8281E]">
                  Interactive Study Takeaways
                </p>
                <h2 className="font-display mt-1 text-4xl font-extrabold uppercase italic tracking-[0.02em] text-[#111215] sm:text-5xl">
                  Key Points Discussed
                </h2>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.1em] tabular-nums text-[#111215]">
                <span>
                  {checked.length}/{keyPoints.length} Reflected
                </span>
                <div className="h-1.5 w-28 overflow-hidden bg-[#D9D6CE]">
                  <div
                    className="h-full bg-[#B8281E] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#D5D1C8] border-b border-[#D5D1C8]">
              {keyPoints.map((pt, idx) => {
                const isDone = checked.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => togglePoint(idx)}
                    className={`group flex w-full items-start gap-5 py-5 text-left transition ${
                      isDone ? "bg-emerald-950/[0.04] px-3" : "hover:bg-white/70 hover:px-3"
                    }`}
                  >
                    <span className="mt-1 shrink-0 font-display text-2xl font-extrabold tabular-nums text-[#B8281E]">
                      0{idx + 1}
                    </span>
                    <p
                      className={`min-w-0 flex-1 text-base leading-relaxed sm:text-[17px] ${
                        isDone
                          ? "font-medium text-emerald-900"
                          : "font-medium text-[#111215]"
                      }`}
                    >
                      {pt}
                    </p>
                    <span className="mt-1 shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                      ) : (
                        <Circle className="h-5 w-5 text-[#9EA0A6] group-hover:text-[#B8281E]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Ice Breaker & Community Responses */}
          <div className="border-l-4 border-[#B8281E] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#B8281E]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Conversation Starter</span>
                </p>
                <h2 className="font-display mt-1 text-3xl font-extrabold uppercase italic text-[#111215]">
                  Ice Breaker
                </h2>
              </div>
              <Link
                href="/community"
                className="text-xs font-bold uppercase tracking-[0.1em] text-[#111215] underline decoration-[#B8281E] underline-offset-4 hover:text-[#B8281E]"
              >
                All community answers
              </Link>
            </div>

            {extraIceBreakers && extraIceBreakers.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-4 border-b border-[#E6E3DC] pb-3">
                {[iceBreaker, ...extraIceBreakers].map((prompt, i) => {
                  const selected = activePrompt === prompt;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActivePrompt(prompt)}
                      className={`relative pb-1 text-xs font-bold uppercase tracking-[0.12em] transition ${
                        selected
                          ? "text-[#111215]"
                          : "text-[#6D7078] hover:text-[#111215]"
                      }`}
                    >
                      Prompt 0{i + 1}
                      {selected && (
                        <span className="absolute inset-x-0 -bottom-3 h-[2px] bg-[#B8281E]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <blockquote
              key={activePrompt}
              className="animate-pan-content mt-5 font-serif text-xl font-medium leading-snug text-[#111215] sm:text-2xl"
            >
              &ldquo;{activePrompt}&rdquo;
            </blockquote>

            <form
              onSubmit={(e) => void handleIcebreakerSubmit(e)}
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-[0.34fr_0.66fr]"
            >
              <input
                type="text"
                maxLength={48}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Name (optional, blank = Anonymous)"
                className="border border-[#D5D1C8] bg-[#F6F2EB] px-3.5 py-2.5 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:bg-white focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  maxLength={300}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Share your honest answer to this prompt..."
                  className="flex-1 border border-[#D5D1C8] bg-[#F6F2EB] px-3.5 py-2.5 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-copper inline-flex h-[42px] shrink-0 items-center gap-1.5 px-5 text-xs font-bold uppercase tracking-[0.1em] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitting ? "..." : "Share"}</span>
                </button>
              </div>
            </form>

            {posts.length > 0 && (
              <div className="mt-6 space-y-3 border-t border-[#E6E3DC] pt-5">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#52555D]">
                  <MessageCircle className="h-3.5 w-3.5 text-[#B8281E]" />
                  <span>Community Responses ({posts.length})</span>
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {posts.map((p) => (
                    <div
                      key={p.id}
                      className="border border-[#E6E3DC] bg-[#F6F2EB]/70 px-4 py-3 text-sm"
                    >
                      {p.promptQuestion && p.promptQuestion !== iceBreaker && (
                        <p className="mb-1 text-[11px] font-bold text-[#B8281E]">
                          Re: {p.promptQuestion}
                        </p>
                      )}
                      <p className="leading-relaxed text-[#111215]">
                        &ldquo;{p.body}&rdquo;
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-[#6D7078]">
                        {p.authorName || "Anonymous"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Dark Cinema Documentary Band: Room Questions & Pull Quotes */}
      {((discussionQuestions && discussionQuestions.length > 0) ||
        (memorableQuotes && memorableQuotes.length > 0)) && (
        <section className="w-full bg-[#0E1015] py-16 text-white sm:py-20">
          <div className="mx-auto max-w-[1180px] space-y-14 px-5 sm:px-8">
            {discussionQuestions && discussionQuestions.length > 0 && (
              <div className="space-y-6">
                <div className="border-b border-white/15 pb-4">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A154]">
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>From Our Live Discussion</span>
                  </p>
                  <h2 className="font-display mt-1 text-4xl font-extrabold uppercase italic text-white">
                    Questions Asked in the Room
                  </h2>
                  <p className="mt-1 text-sm text-white/60">
                    Tap any question to load it into the response box above and
                    add your perspective.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {discussionQuestions.map((q, idx) => {
                    const isSelected = activePrompt === q;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setActivePrompt(q);
                          showToast(
                            "Question loaded! Scroll up to the Ice Breaker box to share your answer.",
                            "success"
                          );
                        }}
                        className={`flex items-start gap-4 border p-4 text-left transition ${
                          isSelected
                            ? "border-[#B8281E] bg-[#B8281E]/15"
                            : "border-white/15 bg-white/[0.03] hover:border-white/40 hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className="font-display text-xl font-extrabold tabular-nums text-[#F2A154]">
                          0{idx + 1}
                        </span>
                        <span className="text-sm font-medium leading-relaxed text-white/90">
                          {q}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {memorableQuotes && memorableQuotes.length > 0 && (
              <div className="space-y-6">
                <div className="border-b border-white/15 pb-4">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#F2A154]">
                    <Quote className="h-3.5 w-3.5" />
                    <span>Voices From the Session</span>
                  </p>
                  <h2 className="font-display mt-1 text-4xl font-extrabold uppercase italic text-white">
                    Memorable Quotes &amp; Advice
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {memorableQuotes.map((quote, idx) => (
                    <blockquote
                      key={idx}
                      className="flex flex-col justify-between gap-4 border-l-2 border-[#B8281E] bg-white/[0.03] p-5"
                    >
                      <p className="font-serif text-lg leading-relaxed text-white/95">
                        {quote}
                      </p>
                      <div className="flex items-center gap-3 border-t border-white/10 pt-3 text-[11px] font-bold uppercase tracking-[0.1em]">
                        <button
                          type="button"
                          onClick={() => handleCopyQuote(quote, idx)}
                          className="inline-flex items-center gap-1.5 text-white/65 transition hover:text-white"
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                              <span className="text-emerald-300">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Quote</span>
                            </>
                          )}
                        </button>
                        <span className="text-white/20">·</span>
                        <button
                          type="button"
                          onClick={() => handleWhatsAppQuote(quote)}
                          className="inline-flex items-center gap-1.5 text-emerald-300 transition hover:text-emerald-200"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </button>
                        <span className="text-white/20">·</span>
                        <button
                          type="button"
                          onClick={() =>
                            setStoryPayload({
                              eyebrow: "Bible Study Quote",
                              quote,
                              attribution: studyTitle,
                            })
                          }
                          className="inline-flex items-center gap-1.5 text-[#F2A154] transition hover:text-white"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                          <span>Story Card</span>
                        </button>
                      </div>
                    </blockquote>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <StoryCardModal
        payload={storyPayload}
        onClose={() => setStoryPayload(null)}
      />
    </div>
  );
}
