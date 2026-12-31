"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Headphones, SkipForward, Square, Volume2 } from "lucide-react";

export interface LofiStation {
  id: string;
  title: string;
  artist: string;
  tag: string;
}

export const CHRISTIAN_LOFI_STATIONS: LofiStation[] = [
  {
    id: "dCzjNfn8774",
    title: "Instrumental Lofi Hymns",
    artist: "The Lofi Christian",
    tag: "Classic Hymns",
  },
  {
    id: "yaTEX4bXiZc",
    title: "Best of Christian Lofi",
    artist: "The Lofi Christian",
    tag: "Chill Worship",
  },
  {
    id: "LIKr7gdklss",
    title: "2-Hour Prayer & Study Lo-Fi",
    artist: "Redefined TV",
    tag: "Deep Focus",
  },
  {
    id: "XdXGypONEhE",
    title: "Bible Study Lo-Fi Beats",
    artist: "Yoni Charis",
    tag: "Peaceful Study",
  },
];

interface ChristianLofiContextValue {
  playing: boolean;
  stationIdx: number;
  currentStation: LofiStation;
  togglePlay: () => void;
  stop: () => void;
  nextStation: () => void;
  selectStation: (idx: number) => void;
}

const ChristianLofiContext = createContext<ChristianLofiContextValue | null>(
  null
);

export function useChristianLofi() {
  const ctx = useContext(ChristianLofiContext);
  if (!ctx) {
    return {
      playing: false,
      stationIdx: 0,
      currentStation: CHRISTIAN_LOFI_STATIONS[0],
      togglePlay: () => {},
      stop: () => {},
      nextStation: () => {},
      selectStation: () => {},
    };
  }
  return ctx;
}

export function ChristianLofiProvider({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const [stationIdx, setStationIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentStation =
    CHRISTIAN_LOFI_STATIONS[stationIdx] || CHRISTIAN_LOFI_STATIONS[0];

  const togglePlay = useCallback(() => {
    setPlaying((prev) => !prev);
  }, []);

  const stop = useCallback(() => {
    setPlaying(false);
  }, []);

  const nextStation = useCallback(() => {
    setStationIdx((prev) => (prev + 1) % CHRISTIAN_LOFI_STATIONS.length);
    setPlaying(true);
  }, []);

  const selectStation = useCallback((idx: number) => {
    if (idx >= 0 && idx < CHRISTIAN_LOFI_STATIONS.length) {
      setStationIdx(idx);
      setPlaying(true);
    }
  }, []);

  const embedSrc = `https://www.youtube.com/embed/${currentStation.id}?autoplay=1&loop=1&playlist=${currentStation.id}&rel=0&modestbranding=1&playsinline=1`;

  return (
    <ChristianLofiContext.Provider
      value={{
        playing,
        stationIdx,
        currentStation,
        togglePlay,
        stop,
        nextStation,
        selectStation,
      }}
    >
      {children}

      {/* Persistent Global Christian Lo-Fi Audio Player (Zero Autoplay Until Clicked) */}
      {mounted &&
        playing &&
        createPortal(
          <div
            className="animate-modal-pop fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] left-3 z-[135] flex items-center gap-3 border border-[#F2A154]/40 bg-[#0A0B0E]/95 px-3.5 py-2.5 text-white shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-md md:bottom-4 md:left-4"
            role="region"
            aria-label="Christian Lo-Fi Bible Study Audio Player"
          >
            {/* Visually hidden embedded YouTube audio player */}
            <iframe
              key={currentStation.id}
              src={embedSrc}
              title={`Christian Lo-Fi: ${currentStation.title}`}
              className="pointer-events-none absolute -left-[9999px] h-1 w-1 opacity-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />

            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#B8281E]/20 text-[#F2A154] ring-1 ring-[#F2A154]/35">
              <Headphones className="h-4 w-4" />
            </div>

            <div className="min-w-0 max-w-[175px] sm:max-w-[220px]">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F2A154]">
                <span className="inline-flex h-2.5 items-end gap-0.5">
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
                <span>Christian Lo-Fi · {currentStation.tag}</span>
              </div>
              <p className="truncate text-xs font-semibold text-white">
                {currentStation.title}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={nextStation}
                title="Switch Christian Lo-Fi station"
                aria-label="Next Christian Lo-Fi station"
                className="inline-flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-white/80 transition hover:border-[#F2A154] hover:text-[#F2A154]"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={stop}
                title="Stop Christian Lo-Fi"
                aria-label="Stop Christian Lo-Fi"
                className="inline-flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-white/80 transition hover:border-[#B8281E] hover:bg-[#B8281E] hover:text-white"
              >
                <Square className="h-3 w-3 fill-current" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </ChristianLofiContext.Provider>
  );
}

/**
 * Compact inline toggle pill for reader toolbars (Sabbath School, EGW Library).
 */
export function LofiToolbarButton({
  dark = false,
}: {
  dark?: boolean;
}) {
  const { playing, currentStation, togglePlay } = useChristianLofi();

  return (
    <button
      type="button"
      onClick={togglePlay}
      aria-pressed={playing}
      title={
        playing
          ? `Playing ${currentStation.title} — click to pause`
          : "Play Christian Lo-Fi worship & hymns while reading"
      }
      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
        playing
          ? "border-[#F2A154]/60 bg-[#B8281E] text-white"
          : dark
            ? "border-white/20 bg-white/5 text-white/85 hover:border-[#F2A154]"
            : "border-hairline bg-paper text-ink hover:border-ink"
      }`}
    >
      {playing ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-[#F2A154]" />
          <span className="hidden sm:inline">Lo-Fi On</span>
        </>
      ) : (
        <>
          <Headphones className="h-3.5 w-3.5 text-[#B8281E]" />
          <span className="hidden sm:inline">Christian Lo-Fi</span>
        </>
      )}
    </button>
  );
}
