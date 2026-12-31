"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Flame, Globe, HandHeart, Lock, Plus, Send, X } from "lucide-react";
import type { PrayerRequest } from "@/lib/storage";
import { useUI } from "./ToastProvider";

interface PrayerWallProps {
  initialPrayers: PrayerRequest[];
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

const PRAYED_STORAGE_KEY = "ya_prayed_ids_v1";

const PRAYER_TAGS = [
  {
    id: "Guidance",
    label: "Guidance",
    accent: "text-amber-300",
    glow: "rgba(245, 158, 11, 0.28)",
    ring: "rgba(251, 191, 36, 0.45)",
  },
  {
    id: "Peace & Health",
    label: "Peace & Health",
    accent: "text-emerald-300",
    glow: "rgba(52, 211, 153, 0.22)",
    ring: "rgba(52, 211, 153, 0.42)",
  },
  {
    id: "Exams & Work",
    label: "Exams & Work",
    accent: "text-sky-300",
    glow: "rgba(56, 189, 248, 0.22)",
    ring: "rgba(56, 189, 248, 0.42)",
  },
  {
    id: "Family",
    label: "Family",
    accent: "text-orange-300",
    glow: "rgba(251, 146, 60, 0.26)",
    ring: "rgba(251, 146, 60, 0.45)",
  },
  {
    id: "Praise",
    label: "Praise & Gratitude",
    accent: "text-yellow-300",
    glow: "rgba(250, 204, 21, 0.30)",
    ring: "rgba(250, 204, 21, 0.50)",
  },
] as const;

type PrayerTagId = (typeof PRAYER_TAGS)[number]["id"];

const QUICK_STARTERS = [
  "Praying for wisdom and peace as I navigate decisions this week...",
  "Grateful to God for His faithfulness and answered prayers!",
  "Please pray for strength and focus for upcoming exams and work.",
  "Lifting up my family for health, unity, and protection.",
];

const EMBERS = [
  { left: "44%", delay: "0s", dur: "3.8s", drift: "-16px", size: "w-1.5 h-1.5" },
  { left: "51%", delay: "0.9s", dur: "4.4s", drift: "18px", size: "w-1 h-1" },
  { left: "48%", delay: "1.7s", dur: "3.5s", drift: "-8px", size: "w-1.5 h-1.5" },
  { left: "55%", delay: "2.3s", dur: "4.8s", drift: "22px", size: "w-1 h-1" },
  { left: "42%", delay: "3.0s", dur: "4.1s", drift: "-20px", size: "w-1 h-1" },
  { left: "53%", delay: "1.3s", dur: "3.9s", drift: "10px", size: "w-1.5 h-1.5" },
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

  // Split prayers cleanly around the central fire: left ring, right ring, and lower arc
  const leftFlank = visiblePrayers.filter((_, i) => i < 4 && i % 2 === 0);
  const rightFlank = visiblePrayers.filter((_, i) => i < 4 && i % 2 === 1);
  const lowerArc = visiblePrayers.slice(4);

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
        showToast("Your prayer flame is now lit around the fire.", "success");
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
      showToast("Candle lit! Thank you for lifting them in prayer.", "amber");
    } catch {
      // optimistic UI already applied
    }
  }

  const renderGlowingPrayer = (item: PrayerRequest) => {
    const hasPrayed = prayedIds.includes(item.id);
    const { tag, cleanText } = extractTagAndText(item.requestText);
    const tagMeta = PRAYER_TAGS.find((t) => t.id === tag) || PRAYER_TAGS[0];
    // Brighter radiant halo as more people pray for this person
    const glowStrength = Math.min(1, 0.45 + item.prayedCount * 0.14);

    return (
      <article
        key={item.id}
        className="group relative flex flex-col items-center px-5 py-7 text-center transition duration-500"
      >
        {/* Soft Radiant Shining Light Behind the Prayer (No Boring Box!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-2xl transition-all duration-700 group-hover:scale-105"
          style={{
            opacity: hasPrayed ? Math.min(1, glowStrength + 0.25) : glowStrength,
            background: `radial-gradient(ellipse at 50% 42%, ${tagMeta.glow} 0%, rgba(251, 191, 36, 0.12) 45%, transparent 74%)`,
          }}
        />

        {/* Delicate Real Flickering Candle Flame Crowning Each Prayer */}
        <div className="relative mb-2 flex h-10 w-10 items-center justify-center">
          <div
            aria-hidden="true"
            className="animate-sanctuary-glow absolute inset-0 rounded-full bg-amber-400/25 blur-md"
          />
          <img
            src="/images/candle-flame.gif"
            alt=""
            aria-hidden="true"
            className="relative h-9 w-auto select-none object-contain mix-blend-screen"
          />
        </div>

        {/* Category + Author Whisper */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em]">
          <span className={tagMeta.accent}>{tagMeta.label}</span>
          <span className="text-white/25">·</span>
          <span className="tabular-nums text-white/50">
            {item.authorName || "Anonymous"} · {formatShortDate(item.createdAt)}
          </span>
        </div>

        {/* Prayer Text Floating Directly on the Glowing Halo */}
        <p className="mt-3 max-w-[34ch] font-serif text-lg leading-relaxed text-amber-50/95 sm:text-[1.22rem]">
          &ldquo;{cleanText}&rdquo;
        </p>

        {/* Warm Glow Action Pill */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <span className="text-[11px] font-medium tabular-nums text-amber-200/60">
            {item.prayedCount === 0
              ? "Be the first to light a prayer"
              : `${item.prayedCount} ${
                  item.prayedCount === 1 ? "flame" : "flames"
                } lit`}
          </span>
          <button
            type="button"
            disabled={hasPrayed}
            onClick={() => void handlePray(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] transition ${
              hasPrayed
                ? "bg-amber-400/20 text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.35)] ring-1 ring-amber-300/50"
                : "bg-white/10 text-white ring-1 ring-white/25 hover:bg-amber-500 hover:text-[#0A0B0E] hover:ring-amber-400"
            }`}
          >
            {hasPrayed ? (
              <>
                <Flame className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <span>Lit · Prayed</span>
              </>
            ) : (
              <>
                <HandHeart className="h-3.5 w-3.5 text-amber-300" />
                <span>Light a Prayer</span>
              </>
            )}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-10">
      {/* Top Filter Strip & Light Your Own Prayer Button */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-4">
        <div className="no-scrollbar flex items-center gap-5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setFilterTag("all")}
            className={`relative shrink-0 whitespace-nowrap pb-1 text-xs font-bold uppercase tracking-[0.12em] transition ${
              filterTag === "all"
                ? "text-amber-300"
                : "text-white/50 hover:text-white"
            }`}
          >
            All ({prayers.length})
            {filterTag === "all" && (
              <span className="absolute inset-x-0 -bottom-1 h-[2px] bg-amber-400" />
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
                  active ? "text-amber-300" : "text-white/50 hover:text-white"
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-1 h-[2px] bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="inline-flex h-10 items-center gap-2 bg-gradient-to-r from-amber-500 to-[#DC3F27] px-5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-[0_0_28px_rgba(245,158,11,0.3)] transition hover:brightness-110"
        >
          {composerOpen ? (
            <>
              <X className="h-4 w-4" />
              <span>Close</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Add Prayer to the Fire</span>
            </>
          )}
        </button>
      </div>

      {/* Expandable Sanctuary Prayer Composer */}
      {composerOpen && (
        <section className="animate-pan-content mx-auto max-w-3xl border border-amber-400/25 bg-[#110F12]/90 p-6 shadow-[0_0_60px_rgba(245,158,11,0.12)] backdrop-blur-md sm:p-8">
          <div className="border-b border-white/10 pb-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-400">
              Place a Prayer Around the Fire
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold uppercase italic text-white">
              How Can We Stand With You Today?
            </h2>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="mt-6 space-y-5"
          >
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
                        ? "text-amber-300"
                        : "text-white/50 hover:text-white/85"
                    }`}
                  >
                    {t.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-3 h-[2px] bg-amber-400" />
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
                className="w-full border border-white/15 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-amber-400 focus:outline-none"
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
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-white/15 bg-black/40 text-white/60 hover:text-white"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  <span>Around the Fire</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPublic(false)}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 border px-3 text-xs font-bold uppercase tracking-[0.08em] transition ${
                    !isPublic
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-white/15 bg-black/40 text-white/60 hover:text-white"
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
              className="w-full border border-white/15 bg-black/50 px-4 py-3.5 font-serif text-base text-white placeholder:text-white/40 focus:border-amber-400 focus:outline-none"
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
                  className="border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-white/70 transition hover:border-amber-400/50 hover:text-white"
                >
                  {starter.slice(0, 36)}...
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-white/50">
                {isPublic
                  ? "Floats in the glowing prayer circle around the fire."
                  : "Private: visible only to ministry leaders."}
              </span>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 items-center gap-2 bg-gradient-to-r from-amber-500 to-[#DC3F27] px-6 text-xs font-bold uppercase tracking-[0.12em] text-white disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>
                  {submitting
                    ? "Lighting..."
                    : isPublic
                      ? "Light Around the Fire"
                      : "Send Privately"}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* LIVING SANCTUARY CIRCLE: Prayers Surrounding the Central Glistening Fire */}
      <div className="relative py-4">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_minmax(260px,340px)_1fr]">
          {/* Left Ring of Glowing Prayers */}
          <div className="order-2 flex flex-col gap-8 lg:order-1">
            {leftFlank.length > 0 ? (
              leftFlank.map(renderGlowingPrayer)
            ) : (
              <div className="hidden py-10 text-center lg:block">
                <p className="font-serif text-sm italic text-white/35">
                  &ldquo;Where two or three gather in My name, there am I with
                  them.&rdquo;
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-400/50">
                  Matthew 18:20
                </p>
              </div>
            )}
          </div>

          {/* CENTERPIECE: Real Moving & Glistening Fire GIF Radiating Warm Light */}
          <div className="order-1 flex flex-col items-center justify-center py-4 text-center lg:order-2">
            <div className="relative flex h-[280px] w-[280px] items-center justify-center sm:h-[320px] sm:w-[320px]">
              {/* Outer pulsing golden hearth aura */}
              <div
                aria-hidden="true"
                className="animate-sanctuary-glow pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.38)_0%,rgba(234,88,12,0.20)_42%,transparent_72%)] blur-2xl"
              />
              {/* Subtle concentric sanctuary ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-5 rounded-full border border-amber-400/15"
              />
              {/* Floating ember sparks */}
              {EMBERS.map((em, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`animate-ember-rise pointer-events-none absolute bottom-16 rounded-full bg-amber-300 shadow-[0_0_8px_#FBBF24] ${em.size}`}
                  style={
                    {
                      left: em.left,
                      animationDelay: em.delay,
                      "--ember-dur": em.dur,
                      "--ember-drift": em.drift,
                    } as React.CSSProperties
                  }
                />
              ))}

              {/* Real Moving/Glistening Looping Fire GIF (Screen-blended onto Obsidian Night) */}
              <img
                src="/images/sanctuary-fire.gif"
                alt="Glistening sanctuary prayer fire"
                className="relative z-10 h-[240px] w-[200px] select-none object-contain mix-blend-screen sm:h-[275px] sm:w-[230px]"
              />
            </div>

            <div className="mt-2 space-y-1">
              <p className="font-display text-2xl font-extrabold uppercase italic tracking-[0.06em] text-amber-200">
                {totalPrayersLifted}{" "}
                {totalPrayersLifted === 1 ? "Flame" : "Flames"} Lit
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
                {prayers.length}{" "}
                {prayers.length === 1 ? "Prayer" : "Prayers"} Surrounding the
                Fire
              </p>
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-400 underline decoration-amber-400/40 underline-offset-4 transition hover:text-amber-200"
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Add Your Prayer</span>
              </button>
            </div>
          </div>

          {/* Right Ring of Glowing Prayers */}
          <div className="order-3 flex flex-col gap-8">
            {rightFlank.length > 0 ? (
              rightFlank.map(renderGlowingPrayer)
            ) : (
              <div className="hidden py-10 text-center lg:block">
                <p className="font-serif text-sm italic text-white/35">
                  &ldquo;The prayer of a righteous person is powerful and
                  effective.&rdquo;
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-400/50">
                  James 5:16
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Lower Glowing Arc for Additional Prayers Beyond the First 4 */}
        {lowerArc.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/10 pt-10 md:grid-cols-2 lg:grid-cols-3">
            {lowerArc.map(renderGlowingPrayer)}
          </div>
        )}

        {visiblePrayers.length === 0 && (
          <div className="mt-6 text-center">
            <p className="font-serif text-base italic text-white/60">
              No prayers in this category yet — light the first one around the
              fire above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
