"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Globe,
  HandHeart,
  Heart,
  Lock,
  Send,
  Sparkles,
  Sun,
} from "lucide-react";
import type { PrayerRequest } from "@/lib/storage";
import { useUI } from "./ToastProvider";

interface PrayerWallProps {
  initialPrayers: PrayerRequest[];
}

const PRAYED_STORAGE_KEY = "ya_prayed_ids_v1";

const PRAYER_TAGS = [
  { id: "Guidance", label: "Guidance", bar: "bg-spruce", chip: "bg-well text-ink" },
  { id: "Peace & Health", label: "Peace & Health", bar: "bg-emerald-700", chip: "bg-emerald-50 text-emerald-800" },
  { id: "Exams & Work", label: "Exams & Work", bar: "bg-[#2C5368]", chip: "bg-sky-50 text-sky-900" },
  { id: "Family", label: "Family", bar: "bg-copper", chip: "bg-[#FBF0EA] text-copper" },
  { id: "Praise", label: "Praise & Gratitude", bar: "bg-amber-600", chip: "bg-amber-50 text-amber-900" },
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
  const match = raw.match(/^\[(Guidance|Peace & Health|Exams & Work|Family|Praise)\]\s*/);
  if (match) {
    return {
      tag: match[1] as PrayerTagId,
      cleanText: raw.slice(match[0].length),
    };
  }
  const lower = raw.toLowerCase();
  if (lower.includes("thank") || lower.includes("praise") || lower.includes("grateful")) {
    return { tag: "Praise", cleanText: raw };
  }
  if (lower.includes("exam") || lower.includes("job") || lower.includes("work") || lower.includes("school")) {
    return { tag: "Exams & Work", cleanText: raw };
  }
  if (lower.includes("family") || lower.includes("mom") || lower.includes("dad") || lower.includes("home")) {
    return { tag: "Family", cleanText: raw };
  }
  if (lower.includes("heal") || lower.includes("health") || lower.includes("peace") || lower.includes("anxi")) {
    return { tag: "Peace & Health", cleanText: raw };
  }
  return { tag: "Guidance", cleanText: raw };
}

export function PrayerWall({ initialPrayers }: PrayerWallProps) {
  const { showToast } = useUI();
  const [prayers, setPrayers] = useState<PrayerRequest[]>(initialPrayers);
  const [prayedIds, setPrayedIds] = useState<string[]>([]);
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
      {/* Live Prayer Pulse Banner */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="editorial-card flex items-center gap-3.5 p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBF0EA] text-copper">
            <HandHeart className="h-5 w-5" />
          </span>
          <div>
            <p className="font-heading text-2xl font-semibold tabular-nums text-ink">
              {totalPrayersLifted}
            </p>
            <p className="text-xs font-medium text-[#546E7E]">
              Prayers lifted up together
            </p>
          </div>
        </div>
        <div className="editorial-card flex items-center gap-3.5 p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-well text-ink">
            <Sun className="h-5 w-5" />
          </span>
          <div>
            <p className="font-heading text-2xl font-semibold tabular-nums text-ink">
              {prayers.length}
            </p>
            <p className="text-xs font-medium text-[#546E7E]">
              Active wall requests &amp; praises
            </p>
          </div>
        </div>
        <div className="editorial-card flex items-center gap-3.5 p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
            <Heart className="h-5 w-5" />
          </span>
          <div>
            <p className="font-heading text-base font-semibold text-ink">
              Galatians 6:2
            </p>
            <p className="text-xs text-[#546E7E]">
              Bear one another&apos;s burdens in love
            </p>
          </div>
        </div>
      </section>

      {/* Intuitive Prayer Composer */}
      <section className="editorial-card p-6 sm:p-8">
        <div className="border-b border-hairline pb-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-copper">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Share a Prayer or Praise</span>
          </p>
          <h2 className="font-heading mt-1 text-2xl font-semibold text-ink">
            How Can We Stand With You Today?
          </h2>
          <p className="mt-1 text-sm text-[#466070]">
            Pick a topic, post publicly or anonymously so friends can tap &ldquo;I
            Prayed,&rdquo; or send it privately straight to our leaders.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          {/* Topic Pills */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#546E7E]">
              Choose a category
            </span>
            <div className="flex flex-wrap gap-2">
              {PRAYER_TAGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTag(t.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    selectedTag === t.id
                      ? "bg-ink text-white shadow-sm"
                      : "bg-paper text-[#466070] hover:bg-well hover:text-ink"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your first name (leave blank to stay anonymous)"
              className="w-full rounded-lg border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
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
                    : "border-hairline bg-paper text-[#466070] hover:text-ink"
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
                    : "border-hairline bg-paper text-[#466070] hover:text-ink"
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
            placeholder="Share your request or praise report..."
            className="w-full rounded-lg border border-hairline bg-paper px-4 py-3 text-[15px] text-ink placeholder:text-[#6C8494] focus:border-ink focus:bg-white focus:outline-none"
          />

          {/* Quick Starters */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#546E7E]">
              Quick starters:
            </span>
            {QUICK_STARTERS.map((starter, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setRequestText(starter)}
                className="rounded-full bg-paper px-2.5 py-1 text-[11px] font-medium text-[#466070] transition hover:bg-well hover:text-ink"
              >
                {starter.slice(0, 36)}...
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[#546E7E]">
              {isPublic
                ? "Visible on the Prayer Wall so everyone can pray with you."
                : "Private: only ministry leaders signed into /admin can see this."}
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="btn-copper inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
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

      {/* Filterable Community Prayer Cards */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
          <h2 className="font-heading text-2xl font-semibold text-ink">
            Community Prayer Cards
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterTag("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filterTag === "all"
                  ? "bg-ink text-white"
                  : "bg-white text-[#466070] hover:bg-well hover:text-ink"
              }`}
            >
              All ({prayers.length})
            </button>
            {PRAYER_TAGS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterTag(t.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filterTag === t.id
                    ? "bg-ink text-white"
                    : "bg-white text-[#466070] hover:bg-well hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {visiblePrayers.length === 0 ? (
          <div className="editorial-card p-10 text-center">
            <p className="font-heading text-lg font-semibold text-ink">
              No prayer cards in this category yet.
            </p>
            <p className="mt-1.5 text-sm italic text-[#466070]">
              &ldquo;Pray without ceasing.&rdquo; (1 Thessalonians 5:17)
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visiblePrayers.map((item) => {
              const hasPrayed = prayedIds.includes(item.id);
              const { tag, cleanText } = extractTagAndText(item.requestText);
              const tagMeta =
                PRAYER_TAGS.find((t) => t.id === tag) || PRAYER_TAGS[0];

              return (
                <article
                  key={item.id}
                  className="editorial-card relative flex flex-col justify-between gap-5 overflow-hidden p-6 pt-7"
                >
                  <span
                    className={`absolute left-0 right-0 top-0 h-1.5 ${tagMeta.bar}`}
                    aria-hidden="true"
                  />

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${tagMeta.chip}`}
                      >
                        {tagMeta.label}
                      </span>
                      <span className="tabular-nums text-[#546E7E]">
                        {item.authorName || "Anonymous"} ·{" "}
                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-[15.5px] leading-relaxed text-ink">
                      {cleanText}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-hairline pt-4">
                    <span className="text-xs font-medium text-[#546E7E] tabular-nums">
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
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                        hasPrayed
                          ? "bg-emerald-50 text-emerald-800"
                          : "btn-ink"
                      }`}
                    >
                      <HandHeart className="h-3.5 w-3.5" />
                      <span>{hasPrayed ? "Prayed ✓" : "I Prayed for You"}</span>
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
