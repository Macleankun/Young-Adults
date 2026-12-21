"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  MessageCircle,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import type { BibleStudy } from "@/data/studies";
import type { RatingSummary } from "@/lib/storage";

interface StudiesExplorerProps {
  studies: BibleStudy[];
  ratingsMap: Record<string, RatingSummary>;
}

const FILTERS = [
  { id: "all", label: "All Studies" },
  { id: "popular", label: "Most Popular" },
  { id: "relationships", label: "Relationships" },
  { id: "wellness", label: "Mental & Health" },
  { id: "faith", label: "Faith & Culture" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

const CATEGORY_ACCENT: Record<string, { bar: string; badge: string }> = {
  wellness: {
    bar: "bg-emerald-700",
    badge: "bg-emerald-50 text-emerald-800",
  },
  relationships: {
    bar: "bg-copper",
    badge: "bg-[#FBF0EA] text-copper",
  },
  faith: {
    bar: "bg-spruce",
    badge: "bg-well text-ink",
  },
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
    <div className="space-y-6">
      {/* Filter chips + search input */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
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
                className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-ink text-white shadow-sm"
                    : "bg-white text-[#466070] shadow-sm hover:bg-well hover:text-ink"
                }`}
              >
                {f.id === "all" ? `All Sessions (${studies.length})` : f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C8494]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search topic, leader, or verse..."
            aria-label="Search Bible studies"
            className="w-full rounded-lg border border-hairline bg-white py-2 pl-10 pr-4 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs font-medium text-[#546E7E]">
          <span>
            Showing {filtered.length}{" "}
            {filtered.length === 1 ? "session" : "sessions"}
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filtered.map((study) => {
              const stats = ratingsMap[`study:${study.id}`];
              const accent =
                CATEGORY_ACCENT[study.category] || CATEGORY_ACCENT.faith;

              return (
                <Link
                  key={study.id}
                  href={`/studies/${study.id}`}
                  className="editorial-card editorial-card-interactive group relative flex flex-col justify-between gap-5 overflow-hidden p-6 pl-7"
                >
                  <span
                    className={`absolute bottom-0 left-0 top-0 w-1.5 ${accent.bar}`}
                    aria-hidden="true"
                  />

                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${accent.badge}`}
                        >
                          {study.topic}
                        </span>
                        {study.isPopular && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-copper/12 px-2.5 py-0.5 font-semibold text-copper">
                            <Sparkles className="h-3 w-3" />
                            <span>Popular</span>
                          </span>
                        )}
                      </div>
                      <span className="font-medium tabular-nums text-[#546E7E]">
                        {study.date}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-heading text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink transition group-hover:text-copper">
                        {study.title}
                      </h3>
                      <p className="mt-1 text-[15px] font-medium text-[#3C5565]">
                        {study.subheading}
                      </p>
                      <p className="mt-1.5 text-xs font-medium text-[#546E7E]">
                        Led by {study.ledBy}
                      </p>
                    </div>

                    <div className="space-y-2 rounded-xl bg-paper/80 p-3.5">
                      <p className="text-xs font-semibold text-ink">
                        <BookOpen className="mr-1.5 inline h-3.5 w-3.5 text-copper" />
                        {study.verses}
                      </p>
                      <p className="line-clamp-2 text-xs leading-relaxed text-[#466070]">
                        <strong className="font-semibold text-ink">
                          Ice Breaker:
                        </strong>{" "}
                        {study.iceBreaker}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4 text-xs">
                    <div className="flex flex-wrap items-center gap-3 text-[#546E7E]">
                      <span className="inline-flex items-center gap-1 font-medium text-ink">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                        {study.keyPoints.length} takeaways
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageCircle className="h-3.5 w-3.5 text-copper" />
                        Ice breaker &amp; Q&amp;A
                      </span>
                      {stats && stats.count > 0 && (
                        <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                          <Star className="h-3.5 w-3.5 fill-copper text-copper" />
                          {stats.average.toFixed(1)} ({stats.count})
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-ink transition group-hover:text-copper">
                      Explore Session
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="editorial-card p-10 text-center">
            <p className="text-sm font-semibold text-ink">
              No Bible studies matched your search.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="btn-outline mt-4 inline-flex items-center rounded-lg px-4 py-2 text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
