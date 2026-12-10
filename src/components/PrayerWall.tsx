"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Globe, HandHeart, Lock, Send, Sparkles } from "lucide-react";
import type { PrayerRequest } from "@/lib/storage";
import { useUI } from "./ToastProvider";

interface PrayerWallProps {
  initialPrayers: PrayerRequest[];
}

const PRAYED_STORAGE_KEY = "ya_prayed_ids_v1";

export function PrayerWall({ initialPrayers }: PrayerWallProps) {
  const { showToast } = useUI();
  const [prayers, setPrayers] = useState<PrayerRequest[]>(initialPrayers);
  const [prayedIds, setPrayedIds] = useState<string[]>([]);
  const [authorName, setAuthorName] = useState("");
  const [requestText, setRequestText] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PRAYED_STORAGE_KEY);
      if (saved) setPrayedIds(JSON.parse(saved) as string[]);
    } catch {
      // ignore
    }
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (requestText.trim().length < 3 || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || null,
          requestText: requestText.trim(),
          isPublic,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not submit prayer request.", "amber");
        return;
      }

      if (isPublic && data.prayer) {
        setPrayers((prev) => [data.prayer as PrayerRequest, ...prev]);
        showToast("Your prayer request is now on the Prayer Wall.", "success");
      } else {
        showToast(
          "Your private prayer request was sent safely to our ministry leaders.",
          "success"
        );
      }

      setAuthorName("");
      setRequestText("");
    } catch {
      showToast("Network error while sending prayer request.", "amber");
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePray(id: string) {
    if (prayedIds.includes(id)) return;
    const nextIds = [...prayedIds, id];
    setPrayedIds(nextIds);
    try {
      window.localStorage.setItem(PRAYED_STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // ignore
    }

    setPrayers((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, prayedCount: p.prayedCount + 1 } : p
      )
    );

    try {
      const res = await fetch(`/api/prayers/${id}/pray`, { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { prayedCount: number };
        setPrayers((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, prayedCount: data.prayedCount } : p
          )
        );
      }
      showToast("Thank you for lifting someone up in prayer!", "amber");
    } catch {
      // optimistic UI already applied
    }
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Submit Prayer Form */}
      <section className="rounded-2xl border border-purple-500/35 bg-gradient-to-br from-purple-950/35 via-slate-900 to-slate-900 p-5 shadow-xl sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-500/15 text-purple-300">
            <HandHeart className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">
              Share a Prayer Request
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              Post publicly so the whole Young Adults family can pray with you,
              or send privately straight to our youth leaders.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your first name (leave blank to stay Anonymous)"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none"
            />

            <div
              role="group"
              aria-label="Prayer visibility"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition ${
                  isPublic
                    ? "border-purple-500/60 bg-purple-500/20 text-purple-200"
                    : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                Public Wall
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold transition ${
                  !isPublic
                    ? "border-emerald-500/60 bg-emerald-500/20 text-emerald-200"
                    : "border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                Leaders Only
              </button>
            </div>
          </div>

          <textarea
            rows={3}
            required
            maxLength={800}
            value={requestText}
            onChange={(e) => setRequestText(e.target.value)}
            placeholder="How can we pray for you today? (Exams, family, health, guidance, gratitude...)"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-purple-500 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              {isPublic
                ? "Visible on the community Prayer Wall so others can pray with you."
                : "Private — only ministry leaders signed into /admin can read this."}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-purple-500 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              <span>
                {submitting
                  ? "Submitting..."
                  : isPublic
                  ? "Post to Prayer Wall"
                  : "Send Privately to Leaders"}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* Public Prayer Cards */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
          <Sparkles className="h-4 w-4 text-purple-400" />
          Community Prayer Requests ({prayers.length})
        </h2>

        {prayers.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <p className="text-sm font-bold text-slate-300">
              No public prayer requests yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              &ldquo;Bear one another&apos;s burdens, and so fulfill the law of
              Christ.&rdquo; — Galatians 6:2
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {prayers.map((item) => {
              const hasPrayed = prayedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-purple-300">
                        {item.authorName || "Anonymous"}
                      </span>
                      <span className="text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-200">
                      {item.requestText}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800 pt-3">
                    <span className="text-xs text-slate-400">
                      {item.prayedCount === 0
                        ? "Be the first to pray"
                        : `${item.prayedCount} ${
                            item.prayedCount === 1 ? "person" : "people"
                          } prayed`}
                    </span>
                    <button
                      type="button"
                      disabled={hasPrayed}
                      onClick={() => void handlePray(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                        hasPrayed
                          ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                          : "border border-purple-500/40 bg-purple-500/15 text-purple-200 hover:bg-purple-500/30"
                      }`}
                    >
                      <HandHeart className="h-3.5 w-3.5" />
                      <span>{hasPrayed ? "Prayed ✓" : "I Prayed"}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
