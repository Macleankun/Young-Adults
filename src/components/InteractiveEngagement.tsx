"use client";

import { useEffect, useState } from "react";
import { Lock, Send, ShieldCheck, Star } from "lucide-react";
import type { RatingSummary, ShoeBoxNote, TargetType } from "@/lib/storage";
import { useUI } from "./ToastProvider";

interface InteractiveEngagementProps {
  targetType: TargetType;
  targetId: string;
  title: string;
  showRatings?: boolean;
  initialRating?: RatingSummary;
  initialNotes?: ShoeBoxNote[];
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export function InteractiveEngagement({
  targetType,
  targetId,
  title,
  showRatings = true,
  initialRating = { average: 0, count: 0 },
  initialNotes = [],
}: InteractiveEngagementProps) {
  const { showToast } = useUI();
  const [rating, setRating] = useState<RatingSummary>(initialRating);
  const [userStars, setUserStars] = useState<number>(0);
  const [submittingStar, setSubmittingStar] = useState(false);

  const [notes, setNotes] = useState<ShoeBoxNote[]>(initialNotes);
  const [noteInput, setNoteInput] = useState("");
  const [submittingNote, setSubmittingNote] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(
        `ya_user_star_${targetType}_${targetId}`
      );
      if (saved) setUserStars(Number(saved));
    } catch {
      // Ignore storage access errors
    }

    const params = new URLSearchParams({ targetType, targetId });
    if (showRatings) {
      fetch(`/api/ratings?${params.toString()}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          const s = data?.summary ?? data;
          if (s && typeof s.count === "number") {
            setRating({ average: Number(s.average), count: s.count });
          }
        })
        .catch(() => {});
    }

    fetch(`/api/shoebox?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.notes)) {
          setNotes(data.notes);
        }
      })
      .catch(() => {});
  }, [targetType, targetId, showRatings]);

  const handleRate = async (stars: number) => {
    if (submittingStar) return;
    setSubmittingStar(true);
    setUserStars(stars);

    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, stars }),
      });
      if (!res.ok) throw new Error("Rating request failed");
      const data = await res.json();
      const s = data?.summary ?? data;
      if (s && typeof s.count === "number") {
        setRating({ average: Number(s.average), count: s.count });
      }
      try {
        window.localStorage.setItem(
          `ya_user_star_${targetType}_${targetId}`,
          String(stars)
        );
      } catch {}
      showToast(`You rated "${title}" ${stars} out of 5 stars!`, "amber");
    } catch {
      showToast("Could not save rating right now. Please try again.", "amber");
    } finally {
      setSubmittingStar(false);
    }
  };

  const handleShoeBoxSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (trimmed.length < 2 || submittingNote) return;

    setSubmittingNote(true);
    try {
      const res = await fetch("/api/shoebox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, text: trimmed, body: trimmed }),
      });
      if (!res.ok) throw new Error("Shoe Box request failed");
      const data = await res.json();
      if (data.note) {
        setNotes((prev) => [data.note, ...prev]);
      }
      setNoteInput("");
      showToast(
        "Your anonymous note was delivered to The Shoe Box for leaders!",
        "success"
      );
    } catch {
      showToast("Could not submit your note right now. Please try again.", "amber");
    } finally {
      setSubmittingNote(false);
    }
  };

  return (
    <div className="space-y-5">
      {showRatings && (
        <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-950 p-5 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400">
              <Star className="h-5 w-5 fill-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">
                {targetType === "study"
                  ? "Rate This Bible Study"
                  : "Rate This Event"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {rating.count > 0 ? (
                  <>
                    Community Average:{" "}
                    <strong className="text-amber-400">
                      {rating.average.toFixed(1)} / 5.0
                    </strong>{" "}
                    ({rating.count} {rating.count === 1 ? "rating" : "ratings"})
                  </>
                ) : (
                  "No ratings yet — be the first to share feedback!"
                )}
                {userStars > 0 && (
                  <span className="text-emerald-400">
                    {" "}
                    · Your rating: {userStars}★
                  </span>
                )}
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-1"
            role="group"
            aria-label={`Rate ${title}`}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                disabled={submittingStar}
                onClick={() => handleRate(star)}
                aria-label={`Rate ${star} out of 5 stars`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-amber-400 transition hover:scale-110 hover:bg-amber-500/10 disabled:opacity-60"
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= userStars ? "fill-amber-400" : ""
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* The Shoe Box */}
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-500/30 bg-purple-500/15 text-purple-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white sm:text-base">
              The Shoe Box: Anonymous Q&amp;A &amp; Comments
            </h3>
            <p className="text-xs text-slate-400">
              Drop a question or comment anonymously — ministry leaders receive it
              directly in the Leader Hub.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleShoeBoxSubmit}
          className="flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            maxLength={400}
            minLength={2}
            required
            placeholder={
              targetType === "study"
                ? "Type an anonymous question or comment..."
                : "Type an anonymous question or note about this event..."
            }
            aria-label="Anonymous Shoe Box question"
            className="w-full flex-1 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submittingNote}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-purple-500 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submittingNote ? "Sending..." : "Submit"}
          </button>
        </form>

        <div className="space-y-2.5 pt-1">
          {notes.length > 0 ? (
            notes.map((note) => (
              <div
                key={note.id}
                className="rounded-xl border border-slate-800/90 bg-slate-900 px-4 py-3 text-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="flex items-start gap-2 text-slate-200">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-purple-400" />
                    <span>&ldquo;{note.body}&rdquo;</span>
                  </p>
                  <span className="shrink-0 whitespace-nowrap text-[11px] text-slate-500">
                    {formatDate(note.createdAt)}
                  </span>
                </div>
                {note.leaderReply && (
                  <div className="mt-2.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    <strong className="text-emerald-300">Leader Reply: </strong>
                    {note.leaderReply}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-xs italic text-slate-500">
              No anonymous notes in the shoe box yet. Be the first to ask!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
