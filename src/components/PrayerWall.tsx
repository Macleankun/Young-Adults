"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Flame,
  Globe,
  HandHeart,
  Lock,
  Plus,
  Send,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { PrayerRequest } from "@/lib/storage";
import { FiresideGatherers, type FiresidePerson } from "./FiresideGatherers";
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

  // Fireside gatherers (walk in on EVERY tab open -> sit down -> blink around the fire!)
  const [arrivingIds, setArrivingIds] = useState<string[]>([]);
  const [arrivalDelays, setArrivalDelays] = useState<Record<string, number>>({});
  const [privateVisitors, setPrivateVisitors] = useState<FiresidePerson[]>([]);
  const [highlightedPrayerId, setHighlightedPrayerId] = useState<string | null>(
    null
  );
  const knownIdsRef = useRef<Set<string>>(
    new Set(initialPrayers.map((p) => p.id))
  );

  const handleArrivalComplete = useCallback((id: string) => {
    setArrivingIds((prev) => prev.filter((item) => item !== id));
  }, []);

  // Trigger walking-to-the-fire entrance EVERY time the Prayer Sanctuary tab is opened
  useEffect(() => {
    const entranceIds =
      initialPrayers.length > 0
        ? initialPrayers.slice(0, 12).map((p) => p.id)
        : ["welcome-gatherer"];
    const delays: Record<string, number> = {};
    entranceIds.forEach((id, idx) => {
      delays[id] = idx * 200;
    });
    setArrivalDelays(delays);
    setArrivingIds(entranceIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Also replay gentle walk-in if user switches back to this browser tab after being away
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== "visible") return;
      const currentIds =
        prayers.length > 0
          ? prayers.slice(0, 12).map((p) => p.id)
          : ["welcome-gatherer"];
      const delays: Record<string, number> = {};
      currentIds.forEach((id, idx) => {
        delays[id] = idx * 180;
      });
      setArrivalDelays(delays);
      setArrivingIds(currentIds);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [prayers]);

  // Live 30-second auto-refresh when tab is active so new flames & prayers arrive live
  useEffect(() => {
    const interval = window.setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/prayers", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { prayers?: PrayerRequest[] };
        if (!Array.isArray(data.prayers)) return;

        const newlyFound: string[] = [];
        for (const p of data.prayers) {
          if (!knownIdsRef.current.has(p.id)) {
            knownIdsRef.current.add(p.id);
            newlyFound.push(p.id);
          }
        }
        if (newlyFound.length > 0) {
          setArrivalDelays((prev) => {
            const next = { ...prev };
            newlyFound.forEach((id, i) => {
              next[id] = i * 200;
            });
            return next;
          });
          setArrivingIds((prev) => [
            ...prev,
            ...newlyFound.filter((id) => !prev.includes(id)),
          ]);
        }
        setPrayers(data.prayers);
      } catch {
        // Silent background poll failure
      }
    }, 30_000);

    return () => window.clearInterval(interval);
  }, []);

  const firesidePeople = useMemo<FiresidePerson[]>(() => {
    const fromPrayers: FiresidePerson[] = prayers.map((p) => {
      const { tag } = extractTagAndText(p.requestText);
      const who = p.authorName || "Anonymous";
      return { id: p.id, label: `${who} · ${tag}`, prayerId: p.id };
    });
    const combined = [...privateVisitors, ...fromPrayers];
    if (combined.length === 0) {
      return [{ id: "welcome-gatherer", label: "Quiet Vigil" }];
    }
    return combined;
  }, [prayers, privateVisitors]);

  const handleSelectFiresidePerson = useCallback((person: FiresidePerson) => {
    if (!person.prayerId) return;
    const targetId = person.prayerId;
    setFilterTag("all");
    setHighlightedPrayerId(targetId);

    window.setTimeout(() => {
      const el = document.getElementById(`prayer-card-${targetId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 60);

    window.setTimeout(() => {
      setHighlightedPrayerId((prev) => (prev === targetId ? null : prev));
    }, 2600);
  }, []);

  // Real-time Web Audio API Campfire Crackling Synthesizer
  const [fireAudioOn, setFireAudioOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const crackleTimerRef = useRef<number | null>(null);
  const fireAudioOnRef = useRef(false);

  const stopFireAudio = () => {
    fireAudioOnRef.current = false;
    setFireAudioOn(false);
    if (crackleTimerRef.current !== null) {
      window.clearTimeout(crackleTimerRef.current);
      crackleTimerRef.current = null;
    }
    const ctx = audioCtxRef.current;
    const gain = masterGainRef.current;
    if (ctx && gain) {
      try {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
        window.setTimeout(() => {
          ctx.close().catch(() => {});
        }, 280);
      } catch {
        ctx.close().catch(() => {});
      }
    }
    audioCtxRef.current = null;
    masterGainRef.current = null;
  };

  const startFireAudio = () => {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) {
      showToast("Your browser does not support Web Audio.", "amber");
      return;
    }

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.42, ctx.currentTime + 0.7);
      master.connect(ctx.destination);

      // Layer 1: Warm deep hearth rumble (Brownian noise -> 175 Hz Lowpass)
      const sampleRate = ctx.sampleRate;
      const rumbleBuf = ctx.createBuffer(1, sampleRate * 3, sampleRate);
      const rumbleData = rumbleBuf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < rumbleData.length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.025 * white) / 1.025;
        rumbleData[i] = lastOut * 3.2;
      }
      const rumbleSrc = ctx.createBufferSource();
      rumbleSrc.buffer = rumbleBuf;
      rumbleSrc.loop = true;

      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = "lowpass";
      rumbleFilter.frequency.value = 180;
      rumbleFilter.Q.value = 0.7;

      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.45;

      // Subtle breathing LFO synced with flame pulse (~0.28 Hz)
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.28;
      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 0.1;
      lfo.connect(lfoDepth);
      lfoDepth.connect(rumbleGain.gain);
      lfo.start();

      rumbleSrc.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(master);
      rumbleSrc.start();

      // Layer 2: Soft flickering flame hiss (Bandpass around 850 Hz)
      const hissBuf = ctx.createBuffer(1, sampleRate * 2, sampleRate);
      const hissData = hissBuf.getChannelData(0);
      for (let i = 0; i < hissData.length; i++) {
        hissData[i] = (Math.random() * 2 - 1) * 0.25;
      }
      const hissSrc = ctx.createBufferSource();
      hissSrc.buffer = hissBuf;
      hissSrc.loop = true;

      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = "bandpass";
      hissFilter.frequency.value = 850;
      hissFilter.Q.value = 1.1;

      const hissGain = ctx.createGain();
      hissGain.gain.value = 0.045;

      hissSrc.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(master);
      hissSrc.start();

      audioCtxRef.current = ctx;
      masterGainRef.current = master;
      fireAudioOnRef.current = true;
      setFireAudioOn(true);

      // Layer 3: Organic wood crackles & ember snaps
      const triggerCrackle = () => {
        if (!fireAudioOnRef.current || !audioCtxRef.current || !masterGainRef.current) {
          return;
        }
        const activeCtx = audioCtxRef.current;
        const activeMaster = masterGainRef.current;

        const burstCount = Math.random() < 0.28 ? 2 : 1;
        for (let b = 0; b < burstCount; b++) {
          const offset = b * (0.015 + Math.random() * 0.045);
          const dur = 0.008 + Math.random() * 0.022;
          const frames = Math.max(64, Math.floor(activeCtx.sampleRate * dur));
          const buf = activeCtx.createBuffer(1, frames, activeCtx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < frames; i++) {
            const env = Math.pow(1 - i / frames, 2.2);
            data[i] = (Math.random() * 2 - 1) * env;
          }

          const src = activeCtx.createBufferSource();
          src.buffer = buf;

          const bp = activeCtx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.value = 1400 + Math.random() * 3400;
          bp.Q.value = 1.6 + Math.random() * 2.4;

          const popGain = activeCtx.createGain();
          popGain.gain.value = 0.14 + Math.random() * 0.34;

          src.connect(bp);
          bp.connect(popGain);

          if (typeof activeCtx.createStereoPanner === "function") {
            const pan = activeCtx.createStereoPanner();
            pan.pan.value = (Math.random() - 0.5) * 0.45;
            popGain.connect(pan);
            pan.connect(activeMaster);
          } else {
            popGain.connect(activeMaster);
          }

          src.start(activeCtx.currentTime + offset);
        }

        const nextDelay = 85 + Math.random() * 380;
        crackleTimerRef.current = window.setTimeout(triggerCrackle, nextDelay);
      };

      crackleTimerRef.current = window.setTimeout(triggerCrackle, 180);
    } catch {
      showToast("Could not start fire sound on this device.", "amber");
    }
  };

  const toggleFireAudio = () => {
    if (fireAudioOn) {
      stopFireAudio();
    } else {
      startFireAudio();
    }
  };

  useEffect(() => {
    return () => {
      stopFireAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        const created = data.prayer as PrayerRequest;
        knownIdsRef.current.add(created.id);
        setPrayers((prev) => [created, ...prev]);
        setArrivalDelays((prev) => ({ ...prev, [created.id]: 0 }));
        setArrivingIds((prev) => [...prev, created.id]);
        showToast("Your prayer flame is now lit around the fire.", "success");
      } else {
        const privateId = `private-${Date.now()}`;
        setPrivateVisitors((prev) => [
          { id: privateId, label: "Quiet Prayer" },
          ...prev,
        ]);
        setArrivalDelays((prev) => ({ ...prev, [privateId]: 0 }));
        setArrivingIds((prev) => [...prev, privateId]);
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

    const isSpotlighted = highlightedPrayerId === item.id;

    return (
      <article
        key={item.id}
        id={`prayer-card-${item.id}`}
        className={`group relative flex flex-col items-center px-5 py-7 text-center transition duration-500 ${
          isSpotlighted
            ? "scale-[1.03] rounded-2xl ring-1 ring-[#F2A154]/60 shadow-[0_0_45px_rgba(242,161,84,0.3)]"
            : ""
        }`}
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

        {/* Delicate Real Flickering Candle Flame Crowning Each Prayer (Feathered & Seamlessly Blended) */}
        <div className="relative mb-2 flex h-11 w-11 items-center justify-center">
          <div
            aria-hidden="true"
            className="animate-sanctuary-glow pointer-events-none absolute inset-0 rounded-full bg-[#F2A154]/25 blur-md"
          />
          <img
            src="/images/candle-flame.gif"
            alt=""
            aria-hidden="true"
            className="h-10 w-auto select-none object-contain brightness-110 contrast-125 mix-blend-screen"
            style={{
              WebkitMaskImage:
                "radial-gradient(ellipse 42% 45% at 50% 52%, #000 32%, transparent 72%)",
              maskImage:
                "radial-gradient(ellipse 42% 45% at 50% 52%, #000 32%, transparent 72%)",
            }}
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
          className="inline-flex h-10 items-center gap-2 bg-gradient-to-r from-amber-500 to-[#B8281E] px-5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-[0_0_28px_rgba(245,158,11,0.3)] transition hover:brightness-110"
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
                className="inline-flex h-11 items-center gap-2 bg-gradient-to-r from-amber-500 to-[#B8281E] px-6 text-xs font-bold uppercase tracking-[0.12em] text-white disabled:opacity-60"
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
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_minmax(320px,390px)_1fr]">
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

          {/* CENTERPIECE: Seamless Moving & Glistening Fire + Walking/Seated/Blinking Fireside People */}
          <div className="order-1 flex flex-col items-center justify-center py-4 text-center lg:order-2">
            <div className="relative flex h-[330px] w-[330px] items-center justify-center sm:h-[380px] sm:w-[380px]">
              {/* Outer pulsing sunset amber & crimson hearth aura */}
              <div
                aria-hidden="true"
                className="animate-sanctuary-glow pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(242,161,84,0.34)_0%,rgba(184,40,30,0.18)_44%,transparent_72%)] blur-2xl"
              />
              {/* Floating ember sparks */}
              {EMBERS.map((em, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`animate-ember-rise pointer-events-none absolute bottom-24 rounded-full bg-[#F2A154] shadow-[0_0_10px_#F2A154] ${em.size}`}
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

              {/* Real Moving/Glistening Looping Fire GIF — Radial Feathered Mask + Screen Blend = 100% Seamless */}
              <img
                src="/images/sanctuary-fire.gif"
                alt="Glistening sanctuary prayer fire"
                className="h-[220px] w-[195px] select-none object-contain brightness-110 contrast-125 mix-blend-screen sm:h-[250px] sm:w-[220px]"
                style={{
                  WebkitMaskImage:
                    "radial-gradient(ellipse 46% 44% at 50% 60%, #000 32%, rgba(0,0,0,0.55) 52%, transparent 72%)",
                  maskImage:
                    "radial-gradient(ellipse 46% 44% at 50% 60%, #000 32%, rgba(0,0,0,0.55) 52%, transparent 72%)",
                }}
              />

              {/* Animated Outlined People Walking In, Sitting Around the Fire & Blinking Naturally */}
              <FiresideGatherers
                people={firesidePeople}
                arrivingIds={arrivingIds}
                arrivalDelays={arrivalDelays}
                highlightedPrayerId={highlightedPrayerId}
                onArrivalComplete={handleArrivalComplete}
                onSelectPerson={handleSelectFiresidePerson}
              />
            </div>

            <div className="mt-2 flex flex-col items-center space-y-2">
              <p className="font-display text-2xl font-extrabold uppercase italic tracking-[0.06em] text-[#F2A154]">
                {totalPrayersLifted}{" "}
                {totalPrayersLifted === 1 ? "Flame" : "Flames"} Lit
              </p>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
                {prayers.length}{" "}
                {prayers.length === 1 ? "Prayer" : "Prayers"} Surrounding the
                Fire
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={toggleFireAudio}
                  aria-pressed={fireAudioOn}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                    fireAudioOn
                      ? "border-[#F2A154]/60 bg-[#F2A154]/15 text-[#F2A154] shadow-[0_0_20px_rgba(242,161,84,0.25)]"
                      : "border-white/20 bg-white/[0.06] text-white/75 hover:border-[#F2A154]/50 hover:text-white"
                  }`}
                >
                  {fireAudioOn ? (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#F2A154]" />
                      <span>Crackling Fire On</span>
                      <span className="ml-0.5 inline-flex h-2.5 items-end gap-0.5">
                        <span className="animate-audio-wave h-full w-[2px] bg-[#F2A154]" />
                        <span
                          className="animate-audio-wave h-full w-[2px] bg-[#F2A154]"
                          style={{ animationDelay: "0.22s" }}
                        />
                        <span
                          className="animate-audio-wave h-full w-[2px] bg-[#F2A154]"
                          style={{ animationDelay: "0.45s" }}
                        />
                      </span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-white/55" />
                      <span>Play Fire Crackle</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setComposerOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F2A154] underline decoration-[#F2A154]/40 underline-offset-4 transition hover:text-white"
                >
                  <Flame className="h-3.5 w-3.5" />
                  <span>Add Your Prayer</span>
                </button>
              </div>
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
