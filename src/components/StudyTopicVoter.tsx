"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowBigUp, Check, Plus, Send, Sparkles, X } from "lucide-react";
import type { VotableStudyTopic } from "@/lib/storage";
import { useUI } from "./ToastProvider";

const VOTED_STORAGE_KEY = "ya_voted_study_topics_v1";

interface StudyTopicVoterProps {
  initialTopics: VotableStudyTopic[];
}

export function StudyTopicVoter({ initialTopics }: StudyTopicVoterProps) {
  const { showToast } = useUI();
  const [topics, setTopics] = useState<VotableStudyTopic[]>(initialTopics);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [addingOpen, setAddingOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newNote, setNewNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VOTED_STORAGE_KEY);
      if (saved) setVotedIds(JSON.parse(saved) as string[]);
    } catch {
      // ignore
    }
  }, []);

  // Auto-refresh live votes every 30s when tab is active
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/topic-votes", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { topics?: VotableStudyTopic[] };
        if (Array.isArray(data.topics)) setTopics(data.topics);
      } catch {
        // ignore background refresh failure
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const maxVotes = Math.max(1, ...topics.map((t) => t.votes));
  const totalVotes = topics.reduce((sum, t) => sum + t.votes, 0);

  async function handleUpvote(topicId: string) {
    if (votedIds.includes(topicId)) return;
    const nextVoted = [...votedIds, topicId];
    setVotedIds(nextVoted);
    try {
      window.localStorage.setItem(VOTED_STORAGE_KEY, JSON.stringify(nextVoted));
    } catch {
      // ignore
    }

    setTopics((prev) =>
      [...prev]
        .map((t) => (t.id === topicId ? { ...t, votes: t.votes + 1 } : t))
        .sort((a, b) => b.votes - a.votes || a.title.localeCompare(b.title))
    );

    try {
      const res = await fetch("/api/topic-votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "vote", topicId }),
      });
      if (res.ok) {
        const data = (await res.json()) as { topics?: VotableStudyTopic[] };
        if (Array.isArray(data.topics)) setTopics(data.topics);
      }
      showToast("Vote counted! Leaders see the top-voted topics.", "success");
    } catch {
      // optimistic UI already applied
    }
  }

  async function handleAddTopic(e: FormEvent) {
    e.preventDefault();
    if (newTitle.trim().length < 4 || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/topic-votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add",
          title: newTitle.trim(),
          note: newNote.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not add topic right now.", "amber");
        return;
      }
      if (Array.isArray(data.topics)) {
        setTopics(data.topics as VotableStudyTopic[]);
      }
      setNewTitle("");
      setNewNote("");
      setAddingOpen(false);
      showToast("Added to the Sabbath Ballot! Others can now upvote it.", "success");
    } catch {
      showToast("Network error while adding topic.", "amber");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/15 pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A154]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Sabbath Afternoon Ballot · {totalVotes} Votes Cast</span>
          </p>
          <h2 className="font-display text-4xl font-extrabold uppercase italic tracking-[0.02em] text-white sm:text-5xl">
            Vote on Our Next Study
          </h2>
          <p className="max-w-xl text-sm text-white/65">
            Upvote the real-life topics you want us to unpack next under the
            trees at Area 14, or add your own topic straight to the ballot.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddingOpen((v) => !v)}
          className="btn-copper inline-flex h-10 shrink-0 items-center gap-1.5 px-5 text-xs font-bold uppercase tracking-[0.12em]"
        >
          {addingOpen ? (
            <>
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Topic to Ballot</span>
            </>
          )}
        </button>
      </div>

      {addingOpen && (
        <form
          onSubmit={(e) => void handleAddTopic(e)}
          className="animate-pan-content space-y-3 border-l-4 border-[#F2A154] bg-[#161922] p-5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              minLength={4}
              maxLength={85}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Topic title (e.g. Navigating Family Expectations)"
              className="w-full border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#F2A154] focus:outline-none"
            />
            <input
              type="text"
              maxLength={140}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Short angle or question to cover (optional)"
              className="w-full border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#F2A154] focus:outline-none"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="btn-copper inline-flex h-9 items-center gap-1.5 px-5 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? "Adding..." : "Put on Ballot"}</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {topics.map((topic, idx) => {
          const voted = votedIds.includes(topic.id);
          const barPct =
            topic.votes > 0
              ? Math.max(8, Math.round((topic.votes / maxVotes) * 100))
              : 0;

          return (
            <article
              key={topic.id}
              className="relative flex items-center justify-between gap-4 overflow-hidden border border-white/12 bg-[#161922] p-5 transition hover:border-white/30"
            >
              {/* Subtle vote progress wash along bottom */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-white/5"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#B8281E] to-[#F2A154] transition-all duration-500"
                  style={{ width: `${barPct}%` }}
                />
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#F2A154]">#{idx + 1}</span>
                  {topic.isCustom && (
                    <span className="border border-white/20 px-1.5 py-0.5 text-white/65">
                      Member Idea
                    </span>
                  )}
                </div>
                <h3 className="font-display text-2xl font-extrabold uppercase italic leading-tight text-white">
                  {topic.title}
                </h3>
                <p className="text-xs leading-relaxed text-white/60">
                  {topic.note}
                </p>
              </div>

              <button
                type="button"
                disabled={voted}
                onClick={() => void handleUpvote(topic.id)}
                className={`flex shrink-0 flex-col items-center justify-center border px-3.5 py-2.5 transition ${
                  voted
                    ? "border-[#F2A154]/60 bg-[#F2A154]/15 text-[#F2A154]"
                    : "border-white/20 bg-white/5 text-white hover:border-[#B8281E] hover:bg-[#B8281E]"
                }`}
              >
                {voted ? (
                  <Check className="h-4 w-4 text-[#F2A154]" />
                ) : (
                  <ArrowBigUp className="h-5 w-5" />
                )}
                <span className="mt-0.5 font-display text-lg font-extrabold leading-none tabular-nums">
                  {topic.votes}
                </span>
                <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider opacity-75">
                  {voted ? "Voted" : "Vote"}
                </span>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
