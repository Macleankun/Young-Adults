"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart2,
  Check,
  MessageSquare,
  Send,
} from "lucide-react";
import { COMMUNITY_POLLS } from "@/data/polls";
import { useUI } from "./ToastProvider";

const VOTES_STORAGE_KEY = "ya_poll_votes_v1";

interface WeeklyPulsePollProps {
  initialTallies: Record<string, number[]>;
}

export function WeeklyPulsePoll({ initialTallies }: WeeklyPulsePollProps) {
  const { showToast } = useUI();
  const [activeIdx, setActiveIdx] = useState(0);
  const [tallies, setTallies] =
    useState<Record<string, number[]>>(initialTallies);
  const [myVotes, setMyVotes] = useState<Record<string, number>>({});
  const [voting, setVoting] = useState(false);

  const [takeText, setTakeText] = useState("");
  const [takeAuthor, setTakeAuthor] = useState("");
  const [sendingTake, setSendingTake] = useState(false);
  const [sharedPollIds, setSharedPollIds] = useState<Record<string, boolean>>(
    {}
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VOTES_STORAGE_KEY);
      if (saved) setMyVotes(JSON.parse(saved) as Record<string, number>);
    } catch {
      // ignore
    }
  }, []);

  const poll = COMMUNITY_POLLS[activeIdx] || COMMUNITY_POLLS[0];
  const counts = poll.options.map((_, i) => tallies[poll.id]?.[i] ?? 0);
  const totalVotes = counts.reduce((sum, n) => sum + n, 0);
  const myChoice = myVotes[poll.id];
  const hasVoted = typeof myChoice === "number";

  async function handleVote(optionIdx: number) {
    if (hasVoted || voting) return;
    setVoting(true);

    const nextVotes = { ...myVotes, [poll.id]: optionIdx };
    setMyVotes(nextVotes);
    try {
      window.localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(nextVotes));
    } catch {
      // ignore
    }

    setTallies((prev) => {
      const current = [...(prev[poll.id] || poll.options.map(() => 0))];
      current[optionIdx] = (current[optionIdx] || 0) + 1;
      return { ...prev, [poll.id]: current };
    });

    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId: poll.id, optionIdx }),
      });
      if (res.ok) {
        const data = (await res.json()) as { counts?: number[] };
        if (Array.isArray(data.counts)) {
          setTallies((prev) => ({ ...prev, [poll.id]: data.counts! }));
        }
      }
      showToast("Vote recorded! See how everyone else voted.", "success");
    } catch {
      // optimistic UI already shown
    } finally {
      setVoting(false);
    }
  }

  async function handleQuickTake(e: FormEvent) {
    e.preventDefault();
    if (takeText.trim().length < 2 || sendingTake) return;
    setSendingTake(true);
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "study-icebreaker",
          contextId: poll.id,
          contextLabel: poll.sessionTag,
          promptQuestion: poll.question,
          authorName: takeAuthor.trim() || null,
          body: takeText.trim(),
        }),
      });
      if (!res.ok) {
        showToast("Could not share your take right now.", "amber");
        return;
      }
      setTakeText("");
      setSharedPollIds((prev) => ({ ...prev, [poll.id]: true }));
      showToast("Your take is now live on the Q&A Board!", "success");
    } catch {
      showToast("Network error while sharing.", "amber");
    } finally {
      setSendingTake(false);
    }
  }

  return (
    <section
      aria-label="Live Sabbath Circle Polls"
      className="w-full border-y border-white/10 bg-[#111319] py-16 text-white sm:py-20"
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
        {/* Left 5 Cols: Poll Selector & Context */}
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-2.5">
            <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
              <BarChart2 className="h-3.5 w-3.5" />
              <span>Take a Stand · Live Community Pulse</span>
            </p>
            <h2 className="font-display text-4xl font-extrabold uppercase italic leading-[0.94] tracking-[0.02em] text-white sm:text-5xl">
              Where Do You Stand?
            </h2>
            <p className="text-sm leading-relaxed text-white/65">
              Real questions from our Sabbath afternoon debates. Cast your
              anonymous vote to see how the group splits, or add a one-line take
              for everyone to read.
            </p>
          </div>

          {/* Crisp Numbered Debate Switcher */}
          <div
            className="divide-y divide-white/10 border-y border-white/10"
            role="tablist"
            aria-label="Switch live poll"
          >
            {COMMUNITY_POLLS.map((item, idx) => {
              const active = idx === activeIdx;
              const voted = typeof myVotes[item.id] === "number";
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIdx(idx)}
                  className={`flex w-full items-center justify-between gap-3 py-3 text-left transition ${
                    active
                      ? "text-white"
                      : "text-white/50 hover:text-white/85"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`font-display text-lg font-extrabold tabular-nums ${
                        active ? "text-[#B8281E]" : "text-white/30"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="truncate text-xs font-bold uppercase tracking-[0.1em]">
                      {item.sessionTag}
                    </span>
                  </span>
                  {voted && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      <Check className="h-3 w-3" />
                      Voted
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 7 Cols: Active Poll Stage */}
        <div
          key={poll.id}
          className="animate-pan-content border border-white/15 bg-[#171A23] p-6 sm:p-8 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
            <Link
              href={poll.sessionHref}
              className="text-[#F2A154] transition hover:text-white"
            >
              From: {poll.sessionTag} →
            </Link>
            <span className="tabular-nums text-white/50">
              {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
            </span>
          </div>

          <h3 className="mt-3 font-serif text-2xl font-medium leading-snug text-white sm:text-[1.7rem]">
            &ldquo;{poll.question}&rdquo;
          </h3>

          <div className="mt-6 space-y-3">
            {poll.options.map((opt, i) => {
              const count = counts[i];
              const pct =
                totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
              const isMine = myChoice === i;

              return (
                <button
                  key={i}
                  type="button"
                  disabled={hasVoted || voting}
                  onClick={() => void handleVote(i)}
                  className={`group relative w-full overflow-hidden border px-4 py-3.5 text-left transition ${
                    isMine
                      ? "border-[#B8281E] bg-[#B8281E]/15"
                      : hasVoted
                        ? "border-white/10 bg-white/[0.02]"
                        : "border-white/15 bg-white/[0.03] hover:border-[#B8281E] hover:bg-white/[0.07]"
                  }`}
                >
                  {/* Animated Result Bar */}
                  {hasVoted && (
                    <div
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 transition-all duration-700 ease-out ${
                        isMine ? "bg-[#B8281E]/30" : "bg-white/[0.08]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-sm font-semibold text-white">
                      {isMine && (
                        <Check className="h-4 w-4 shrink-0 text-[#F2A154]" />
                      )}
                      <span>{opt}</span>
                    </span>
                    {hasVoted ? (
                      <span className="shrink-0 font-display text-lg font-extrabold tabular-nums text-white">
                        {pct}%
                      </span>
                    ) : (
                      <span className="shrink-0 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/45 group-hover:text-[#F2A154]">
                        Vote
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Post-Vote Quick Take -> Posts Directly to Community Q&A Board */}
          {hasVoted && !sharedPollIds[poll.id] && (
            <form
              onSubmit={(e) => void handleQuickTake(e)}
              className="animate-pan-content mt-6 space-y-2.5 border-t border-white/10 pt-5"
            >
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F2A154]">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Optional: Tell the group why you voted this way</span>
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[0.34fr_0.66fr]">
                <input
                  type="text"
                  maxLength={40}
                  value={takeAuthor}
                  onChange={(e) => setTakeAuthor(e.target.value)}
                  placeholder="Name (optional)"
                  className="border border-white/15 bg-[#0A0B0E] px-3 py-2 text-xs text-white placeholder-white/40 focus:border-[#B8281E] focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    maxLength={240}
                    value={takeText}
                    onChange={(e) => setTakeText(e.target.value)}
                    placeholder="Drop a quick thought for everyone on the Q&A Board..."
                    className="flex-1 border border-white/15 bg-[#0A0B0E] px-3 py-2 text-sm text-white placeholder-white/40 focus:border-[#B8281E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingTake}
                    className="btn-copper inline-flex h-[38px] shrink-0 items-center gap-1.5 px-4 text-xs font-bold uppercase tracking-[0.1em]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{sendingTake ? "..." : "Share"}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {sharedPollIds[poll.id] && (
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-emerald-300">
              <span>Your thought was shared to the Community Q&amp;A Board!</span>
              <Link
                href="/community"
                className="inline-flex items-center gap-1 font-bold uppercase tracking-[0.1em] text-white hover:text-[#B8281E]"
              >
                <span>View Board</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
