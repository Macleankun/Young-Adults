"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  MessageCircle,
  Search,
  Star,
} from "lucide-react";
import type { BibleStudy } from "@/data/studies";
import type { RatingSummary } from "@/lib/storage";

interface StudiesExplorerProps {
  studies: BibleStudy[];
  ratingsMap: Record<string, RatingSummary>;
}

const FILTERS = [
  { id: "all", label: "All Sessions" },
  { id: "popular", label: "Featured" },
  { id: "relationships", label: "Relationships" },
  { id: "wellness", label: "Mental & Health" },
  { id: "faith", label: "Faith & Culture" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

const STUDY_PHOTOS: Record<string, string> = {
  courtship: "/images/gallery/courtship-1.webp",
  "masks-we-wear": "/images/gallery/masks-we-wear-2.webp",
  "sex-and-romance": "/images/gallery/sex-and-romance-3.webp",
  "gossip-and-profanity": "/images/gallery/courtship-3.webp",
  "drugs-substance-abuse": "/images/gallery/masks-we-wear-3.webp",
  "standing-firm": "/images/gallery/standing-firm-1.webp",
};

export function StudiesExplorer({ studies, ratingsMap }: StudiesExplorerProps) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return studies.filter((study) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "popular" && study.isPopular) ||
        study.category === filter;

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        study.title.toLowerCase().includes(q) ||
        study.subheading.toLowerCase().includes(q) ||
        study.topic.toLowerCase().includes(q) ||
        study.ledBy.toLowerCase().includes(q) ||
        study.verses.toLowerCase().includes(q)
      );
    });
  }, [studies, filter, search]);

  const resetAll = () => {
    setFilter("all");
    setSearch("");
  };

  return (
    <div className="space-y-10">
      {/* Underlined Editorial Filter Bar (No Pill Soup) + Clean Search */}
      <div className="flex flex-col gap-5 border-b border-[#D5D1C8] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="no-scrollbar flex items-center gap-6 overflow-x-auto"
          role="group"
          aria-label="Filter Bible studies"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`relative shrink-0 whitespace-nowrap pb-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
                  active
                    ? "text-[#111215]"
                    : "text-[#6D7078] hover:text-[#111215]"
                }`}
              >
                {f.id === "all" ? `All (${studies.length})` : f.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#B8281E]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6D7078]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topic, leader, or verse..."
            aria-label="Search Bible studies"
            className="w-full border border-[#D5D1C8] bg-white py-2 pl-9 pr-4 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:outline-none"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((study, idx) => {
            const stats = ratingsMap[`study:${study.id}`];
            const photo =
              STUDY_PHOTOS[study.id] || "/images/gallery/courtship-1.webp";

            return (
              <Link
                key={study.id}
                href={`/studies/${study.id}`}
                className="tile-zoom group flex flex-col bg-white p-4"
              >
                {/* Sharp Documentary Photo Frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0B0E]">
                  <img
                    src={photo}
                    alt={study.title}
                    loading={idx < 3 ? "eager" : "lazy"}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-3 top-3 bg-[#0A0B0E]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                    {study.topic}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-white/95 px-2 py-0.5 font-display text-xs font-extrabold tabular-nums text-[#111215]">
                    0{idx + 1}
                  </span>
                </div>

                {/* Editorial Details */}
                <div className="flex flex-1 flex-col justify-between gap-4 pt-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6D7078]">
                      <span>{study.date}</span>
                      {stats && stats.count > 0 && (
                        <span className="inline-flex items-center gap-1 font-bold text-[#111215]">
                          <Star className="h-3 w-3 fill-[#B8281E] text-[#B8281E]" />
                          {stats.average.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-2xl font-extrabold uppercase italic leading-[1.02] tracking-[0.02em] text-[#111215] transition group-hover:text-[#B8281E]">
                      {study.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#52555D]">
                      {study.subheading}
                    </p>
                    <p className="text-xs font-semibold text-[#111215]">
                      Led by {study.ledBy}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-[#E6E3DC] pt-3.5 text-xs">
                    <p className="line-clamp-1 font-semibold text-[#52555D]">
                      <BookOpen className="mr-1.5 inline h-3.5 w-3.5 text-[#B8281E]" />
                      {study.verses}
                    </p>
                    <div className="flex items-center justify-between font-bold uppercase tracking-[0.1em] text-[#111215]">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold normal-case tracking-normal text-[#6D7078]">
                        <MessageCircle className="h-3.5 w-3.5 text-[#B8281E]" />
                        {study.keyPoints.length} takeaways · Q&amp;A
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] group-hover:text-[#B8281E]">
                        Read <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="border border-[#D5D1C8] bg-white p-12 text-center">
          <p className="font-display text-2xl font-extrabold uppercase italic text-[#111215]">
            No Bible Studies Found
          </p>
          <p className="mt-1 text-sm text-[#52555D]">
            Try clearing your search or switching topic tabs.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="btn-ink mt-5 inline-flex h-10 items-center px-5 text-xs font-bold uppercase tracking-[0.12em]"
          >
            Show All Sessions
          </button>
        </div>
      )}
    </div>
  );
}
