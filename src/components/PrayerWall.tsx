"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Globe, HandHeart, Lock, Send } from "lucide-react";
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
    <div className="flex flex-col gap-10">
      {/* Submit Prayer Form */}
      <section className="editorial-card p-6 sm:p-7">
        <div className="border-b border-hairline pb-4">
          <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-ink">
            Share a Prayer Request
          </h2>
          <p className="mt-1 text-sm text-[#575B64]">
            Post publicly so the Young Adults family can pray with you, or send
            it privately straight to our leaders.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your first name (leave blank to stay anonymous)"
              className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
            />

            <div
              role="group"
              aria-label="Prayer visibility"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                  isPublic
                    ? "border-ink bg-ink text-white"
                    : "border-hairline bg-paper text-[#575B64] hover:text-ink"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Public Wall</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                  !isPublic
                    ? "border-ink bg-ink text-white"
                    : "border-hairline bg-paper text-[#575B64] hover:text-ink"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Leaders Only</span>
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
            className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-3 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#6B707A]">
              {isPublic
                ? "Visible on the community Prayer Wall so others can pray with you."
                : "Private: only ministry leaders signed into /admin can read this."}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="btn-ink inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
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
        <div className="flex items-center justify-between border-b border-hairline pb-3">
          <h2 className="font-heading text-lg font-bold text-ink">
            Community Requests
          </h2>
          <span className="text-xs font-medium tabular-nums text-[#6B707A]">
            {prayers.length} active
          </span>
        </div>

        {prayers.length === 0 ? (
          <div className="editorial-card p-10 text-center">
            <p className="text-sm font-semibold text-ink">
              No public prayer requests yet.
            </p>
            <p className="mt-1.5 text-sm italic text-[#575B64]">
              &ldquo;Bear one another&apos;s burdens, and so fulfill the law of
              Christ.&rdquo; (Galatians 6:2)
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {prayers.map((item) => {
              const hasPrayed = prayedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="editorial-card flex flex-col justify-between gap-4 p-5 sm:p-6"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-ink">
                        {item.authorName || "Anonymous"}
                      </span>
                      <span className="tabular-nums text-[#7A7E87]">
                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#3F434C]">
                      {item.requestText}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-hairline pt-3.5">
                    <span className="text-xs text-[#6B707A]">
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
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        hasPrayed
                          ? "border-emerald-700/25 bg-emerald-50 text-emerald-800"
                          : "border-hairline bg-paper text-ink hover:border-ink hover:bg-well"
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
