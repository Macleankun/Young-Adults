"use client";

import { useEffect, useState, type FormEvent } from "react";
import { HandHeart, Lock, MessageSquare, Send } from "lucide-react";
import type { CommunityPost } from "@/lib/storage";
import { useUI } from "./ToastProvider";

const WEEKLY_PROMPTS = [
  "What is one mask you are tired of wearing this week?",
  "What is quietly weighing on your heart that you haven't told anyone yet?",
  "What is one honest prayer you wish someone would pray over you tonight?",
  "Where have you felt stretched thin lately — faith, work, school, or relationships?",
];

function getPromptForWeek(weekKey: string): string {
  let hash = 0;
  for (let i = 0; i < weekKey.length; i++) {
    hash = (hash * 31 + weekKey.charCodeAt(i)) >>> 0;
  }
  return WEEKLY_PROMPTS[hash % WEEKLY_PROMPTS.length];
}

interface BurdenBasketProps {
  initialSlips: CommunityPost[];
  weekKey: string;
}

export function BurdenBasket({ initialSlips, weekKey }: BurdenBasketProps) {
  const { showToast } = useUI();
  const [slips, setSlips] = useState<CommunityPost[]>(initialSlips);
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  const [encourageOpenId, setEncourageOpenId] = useState<string | null>(null);
  const [encourageText, setEncourageText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const prompt = getPromptForWeek(weekKey);

  // Auto-refresh Burden Basket slips & encouragements every 30s when tab is active
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/community?kind=burden-basket", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { posts?: CommunityPost[] };
        if (Array.isArray(data.posts)) {
          setSlips(data.posts);
        }
      } catch {
        // ignore background poll error
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  async function handleDropSlip(e: FormEvent) {
    e.preventDefault();
    if (body.trim().length < 4 || posting) return;
    setPosting(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "burden-basket",
          contextId: `basket-${weekKey}`,
          contextLabel: "Burden Basket",
          promptQuestion: prompt,
          authorName: null, // Strictly anonymous!
          body: body.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not drop slip right now.", "amber");
        return;
      }
      setSlips((prev) => [data.post as CommunityPost, ...prev]);
      setBody("");
      showToast("Dropped anonymously into the Burden Basket.", "success");
    } catch {
      showToast("Network error while dropping slip.", "amber");
    } finally {
      setPosting(false);
    }
  }

  async function handleEncourage(e: FormEvent, slipId: string) {
    e.preventDefault();
    if (encourageText.trim().length < 2 || sendingReply) return;
    setSendingReply(true);
    try {
      const res = await fetch(
        `/api/community/${encodeURIComponent(slipId)}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: null,
            body: encourageText.trim(),
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not send encouragement.", "amber");
        return;
      }
      setSlips((prev) =>
        prev.map((s) =>
          s.id === slipId ? { ...s, replies: [...s.replies, data.reply] } : s
        )
      );
      setEncourageText("");
      setEncourageOpenId(null);
      showToast("Encouragement sent anonymously!", "success");
    } catch {
      showToast("Network error while sending encouragement.", "amber");
    } finally {
      setSendingReply(false);
    }
  }

  return (
    <section className="w-full bg-[#11131A] py-14 text-white sm:py-16">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left 5 Cols: Weekly Real-Talk Prompt + Anonymous Slip Drop */}
          <div className="space-y-5 lg:col-span-5">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A154]">
                <Lock className="h-3.5 w-3.5" />
                <span>100% Anonymous · Real-Talk Basket</span>
              </p>
              <h2 className="font-display text-3xl font-extrabold uppercase italic leading-tight text-white sm:text-4xl">
                The Burden Basket
              </h2>
              <p className="font-serif text-lg italic leading-relaxed text-amber-100/90">
                &ldquo;{prompt}&rdquo;
              </p>
              <p className="text-xs leading-relaxed text-white/55">
                Inspired by our &ldquo;Masks We Wear&rdquo; study. No names, no
                judgement — drop an honest slip and let someone encourage you.
              </p>
            </div>

            <form
              onSubmit={(e) => void handleDropSlip(e)}
              className="space-y-3 border border-white/15 bg-black/40 p-4"
            >
              <textarea
                rows={3}
                required
                maxLength={280}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write honestly and drop it in the basket..."
                className="w-full border border-white/15 bg-[#0A0B0E] px-3.5 py-2.5 font-serif text-sm text-white placeholder:text-white/40 focus:border-[#F2A154] focus:outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-white/45">
                  Posted without a name
                </span>
                <button
                  type="submit"
                  disabled={posting}
                  className="btn-copper inline-flex h-9 items-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{posting ? "Dropping..." : "Drop Anonymously"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right 7 Cols: Recent Slips From the Basket + Encourage Button */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/50">
              <span>Slips in the Basket ({slips.length})</span>
              <span className="text-[#F2A154]">Encourage Each Other</span>
            </div>

            {slips.length === 0 ? (
              <div className="border border-dashed border-white/15 p-8 text-center">
                <HandHeart className="mx-auto h-6 w-6 text-[#F2A154]" />
                <p className="mt-2 font-serif text-base italic text-white/65">
                  The basket is open. Drop the first honest slip — someone here
                  is ready to stand with you.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {slips.slice(0, 6).map((slip) => {
                  const open = encourageOpenId === slip.id;
                  return (
                    <article
                      key={slip.id}
                      className="border-l-2 border-[#F2A154]/60 bg-white/[0.04] p-4"
                    >
                      <p className="font-serif text-base leading-relaxed text-white/95">
                        &ldquo;{slip.body}&rdquo;
                      </p>

                      {slip.replies.length > 0 && (
                        <div className="mt-3 space-y-2 border-l border-white/15 pl-3.5">
                          {slip.replies.map((r) => (
                            <p
                              key={r.id}
                              className="text-xs leading-relaxed text-[#F2A154]/90"
                            >
                              <span className="font-bold uppercase tracking-[0.08em] text-white/60">
                                Encouragement:
                              </span>{" "}
                              {r.body}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between text-[11px]">
                        <span className="text-white/40">Anonymous Slip</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEncourageOpenId(open ? null : slip.id)
                          }
                          className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.1em] text-[#F2A154] transition hover:text-white"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>
                            {open ? "Close" : "Send Encouragement"}
                          </span>
                        </button>
                      </div>

                      {open && (
                        <form
                          onSubmit={(e) => void handleEncourage(e, slip.id)}
                          className="animate-pan-content mt-3 flex flex-col gap-2 sm:flex-row"
                        >
                          <input
                            type="text"
                            required
                            maxLength={240}
                            value={encourageText}
                            onChange={(e) => setEncourageText(e.target.value)}
                            placeholder="Write a short encouraging word or verse..."
                            className="flex-1 border border-white/15 bg-black/50 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#F2A154] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={sendingReply}
                            className="btn-copper inline-flex h-9 items-center justify-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em] disabled:opacity-60"
                          >
                            <Send className="h-3 w-3" />
                            <span>{sendingReply ? "Sending..." : "Send"}</span>
                          </button>
                        </form>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
