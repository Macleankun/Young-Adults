"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Globe, HandHeart, Lock, Plus, Send, X } from "lucide-react";
import type { PrayerRequest } from "@/lib/storage";
import { useUI } from "./ToastProvider";

interface PrayerWallProps {
  initialPrayers: PrayerRequest[];
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

const PRAYED_STORAGE_KEY = "ya_prayed_ids_v1";

const PRAYER_TAGS = [
  { id: "Guidance", label: "Guidance", accent: "text-[#F27D63]" },
  { id: "Peace & Health", label: "Peace & Health", accent: "text-emerald-400" },
  { id: "Exams & Work", label: "Exams & Work", accent: "text-sky-300" },
  { id: "Family", label: "Family", accent: "text-amber-300" },
  { id: "Praise", label: "Praise & Gratitude", accent: "text-amber-400" },
] as const;

type PrayerTagId = (typeof PRAYER_TAGS)[number]["id"];

const QUICK_STARTERS = [
  "Praying for wisdom and peace as I navigate decisions this week...",
  "Grateful to God for His faithfulness and answered prayers!",
  "Please pray for strength and focus for upcoming exams and work.",
  "Lifting up my family for health, unity, and protection.",
];

function extractTagAndText(raw: string): {
  tag: PrayerTagId;
  cleanText: string;
} {
  const match = raw.match(
    /^\[(Guidance|Peace & Health|Exams & Work|Family|Praise)\]\s*/
  );
  if (match) {
    return {
      tag: match[1] as PrayerTagId,
      cleanText: raw.slice(match[0].length),
    };
  }
  const lower = raw.toLowerCase();
  if (
    lower.includes("thank") ||
    lower.includes("praise") ||
    lower.includes("grateful")
  ) {
    return { tag: "Praise", cleanText: raw };
  }
  if (
    lower.includes("exam") ||
    lower.includes("job") ||
    lower.includes("work") ||
    lower.includes("school")
  ) {
    return { tag: "Exams & Work", cleanText: raw };
  }
  if (
    lower.includes("family") ||
    lower.includes("mom") ||
    lower.includes("dad") ||
    lower.includes("home")
  ) {
    return { tag: "Family", cleanText: raw };
  }
  if (
    lower.includes("heal") ||
    lower.includes("health") ||
    lower.includes("peace") ||
    lower.includes("anxi")
  ) {
    return { tag: "Peace & Health", cleanText: raw };
  }
  return { tag: "Guidance", cleanText: raw };
}

export function PrayerWall({ initialPrayers }: PrayerWallProps) {
  const { showToast } = useUI();
  const [prayers, setPrayers] = useState<PrayerRequest[]>(initialPrayers);
  const [prayedIds, setPrayedIds] = useState<string[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<PrayerTagId>("Guidance");
  const [filterTag, setFilterTag] = useState<"all" | PrayerTagId>("all");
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

  const totalPrayersLifted = useMemo(
    () => prayers.reduce((acc, p) => acc + (p.prayedCount || 0), 0),
    [prayers]
  );

  const visiblePrayers = useMemo(() => {
    return prayers.filter((item) => {
      if (filterTag === "all") return true;
      return extractTagAndText(item.requestText).tag === filterTag;
    });
  }, [prayers, filterTag]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (requestText.trim().length < 3 || submitting) return;
    setSubmitting(true);
    try {
      const taggedText = `[${selectedTag}] ${requestText.trim()}`;
      const res = await fetch("/api/prayers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim() || null,
          requestText: taggedText,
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
        showToast("Your prayer is now live on the Prayer Wall.", "success");
      } else {
        showToast(
          "Your private prayer request was sent safely to our ministry leaders.",
          "success"
        );
      }

      setAuthorName("");
      setRequestText("");
      setComposerOpen(false);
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
    <div className="space-y-10">
      {/* Minimal Sanctuary Metrics + Share Request Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
        <div className="flex flex-wrap items-center gap-6 text-xs font-bold uppercase tracking-[0.14em] text-white/60">
          <span className="inline-flex items-center gap-2 text-white">
            <HandHeart className="h-4 w-4 text-[#DC3F27]" />
            <strong className="font-display text-2xl font-extrabold tabular-nums">
              {totalPrayersLifted}
            </strong>
            <span>Prayers Lifted</span>
          </span>
          <span className="text-white/20">|</span>
          <span>
            <strong className="font-display text-2xl font-extrabold tabular-nums text-white">
              {prayers.length}
            </strong>{" "}
            Active Requests
          </span>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="btn-copper inline-flex h-11 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.12em]"
        >
          {composerOpen ? (
            <>
              <X className="h-4 w-4" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Share a Prayer or Praise</span>
            </>
          )}
        </button>
      </div>

      {/* Expandable Dark Sanctuary Composer */}
      {composerOpen && (
        <section className="animate-pan-content border border-white/15 bg-[#12141B] p-6 sm:p-8">
          <div className="border-b border-white/10 pb-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F27D63]">
              Share a Prayer or Praise
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold uppercase italic text-white">
              How Can We Stand With You Today?
            </h2>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="mt-6 space-y-5"
          >
            {/* Underlined Topic Selector */}
            <div className="flex flex-wrap gap-4 border-b border-white/10 pb-3">
              {PRAYER_TAGS.map((t) => {
                const active = selectedTag === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTag(t.id)}
                    className={`relative pb-1 text-xs font-bold uppercase tracking-[0.12em] transition ${
                      active
                        ? "text-white"
                        : "text-white/50 hover:text-white/85"
                    }`}
                  >
                    {t.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-3 h-[2px] bg-[#DC3F27]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                maxLength={80}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="First name (leave blank to stay anonymous)"
                className="w-full border border-white/15 bg-[#0A0B0E] px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-[#DC3F27] focus:outline-none"
              />

              <div
                role="group"
                aria-label="Prayer visibility"
                className="grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  onClick={() => setIsPublic(true)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 border px-3 text-xs font-bold uppercase tracking-[0.08em] transition ${
                    isPublic
                      ? "border-[#DC3F27] bg-[#DC3F27] text-white"
                      : "border-white/15 bg-[#0A0B0E] text-white/60 hover:text-white"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Public Wall</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPublic(false)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 border px-3 text-xs font-bold uppercase tracking-[0.08em] transition ${
                    !isPublic
                      ? "border-[#DC3F27] bg-[#DC3F27] text-white"
                      : "border-white/15 bg-[#0A0B0E] text-white/60 hover:text-white"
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
              maxLength={760}
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
              placeholder="Write your prayer request or praise report..."
              className="w-full border border-white/15 bg-[#0A0B0E] px-4 py-3.5 font-serif text-base text-white placeholder:text-white/40 focus:border-[#DC3F27] focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/45">
                Starters:
              </span>
              {QUICK_STARTERS.map((starter, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setRequestText(starter)}
                  className="border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/70 transition hover:border-white/30 hover:text-white"
                >
                  {starter.slice(0, 36)}...
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-white/50">
                {isPublic
                  ? "Appears on the Prayer Wall so everyone can pray with you."
                  : "Private: visible only to ministry leaders."}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="btn-copper inline-flex h-11 items-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {submitting
                    ? "Sending..."
                    : isPublic
                      ? "Post to Sanctuary Wall"
                      : "Send Privately"}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Underlined Filter Tabs */}
      <div className="no-scrollbar flex items-center gap-6 overflow-x-auto border-b border-white/15 pb-3">
        <button
          type="button"
          onClick={() => setFilterTag("all")}
          className={`relative shrink-0 whitespace-nowrap pb-1 text-xs font-bold uppercase tracking-[0.12em] transition ${
            filterTag === "all"
              ? "text-white"
              : "text-white/50 hover:text-white"
          }`}
        >
          All ({prayers.length})
          {filterTag === "all" && (
            <span className="absolute inset-x-0 -bottom-3 h-[2px] bg-[#DC3F27]" />
          )}
        </button>
        {PRAYER_TAGS.map((t) => {
          const active = filterTag === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterTag(t.id)}
              className={`relative shrink-0 whitespace-nowrap pb-1 text-xs font-bold uppercase tracking-[0.12em] transition ${
                active ? "text-white" : "text-white/50 hover:text-white"
              }`}
            >
              {t.label}
              {active && (
                <span className="absolute inset-x-0 -bottom-3 h-[2px] bg-[#DC3F27]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Candlelit Borderless Sanctuary Entries */}
      {visiblePrayers.length === 0 ? (
        <div className="border border-white/10 bg-[#12141B] p-12 text-center">
          <p className="font-display text-2xl font-extrabold uppercase italic text-white">
            No requests in this category yet
          </p>
          <p className="mt-2 font-serif text-base italic text-white/60">
            &ldquo;Pray without ceasing.&rdquo; (1 Thessalonians 5:17)
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {visiblePrayers.map((item) => {
            const hasPrayed = prayedIds.includes(item.id);
            const { tag, cleanText } = extractTagAndText(item.requestText);
            const tagMeta =
              PRAYER_TAGS.find((t) => t.id === tag) || PRAYER_TAGS[0];

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-6 border border-white/12 bg-[#12141B] p-6 transition hover:border-white/25"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
                    <span className={tagMeta.accent}>{tagMeta.label}</span>
                    <span className="tabular-nums text-white/45">
                      {item.authorName || "Anonymous"} ·{" "}
                      {formatShortDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="font-serif text-lg leading-relaxed text-white/95">
                    {cleanText}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs font-medium tabular-nums text-white/55">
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
                    className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] transition ${
                      hasPrayed
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "btn-copper"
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
    </div>
  );
}
