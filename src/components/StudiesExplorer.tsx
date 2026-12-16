"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Star } from "lucide-react";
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
      {/* Filter chips + crisp search input */}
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
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-hairline bg-white text-[#5A5D66] hover:border-ink hover:text-ink"
                }`}
              >
                {f.id === "all" ? `All (${studies.length})` : f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8E96]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, topic, leader, or verse..."
            aria-label="Search Bible studies"
            className="w-full rounded-full border border-hairline bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder-[#8A8E96] focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[#7A7E87]">
          <span>Archive Index</span>
          <span className="font-mono">{filtered.length} sessions</span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((study, idx) => {
              const stats = ratingsMap[`study:${study.id}`];
              return (
                <Link
                  key={study.id}
                  href={`/studies/${study.id}`}
                  className="editorial-card editorial-card-interactive group flex flex-col justify-between gap-4 p-6"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-[#8A8E96]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-semibold uppercase tracking-[0.12em] text-gold">
                          {study.topic}
                        </span>
                        {study.isPopular && (
                          <>
                            <span className="text-[#C8C3B8]">·</span>
                            <span className="font-semibold text-[#7A1624]">
                              Popular
                            </span>
                          </>
                        )}
                      </div>
                      <span className="font-mono text-[#7A7E87]">
                        {study.date}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-bold leading-snug tracking-[-0.02em] text-ink transition group-hover:text-gold">
                        {study.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#5A5D66]">
                        {study.subheading}
                      </p>
                      <p className="mt-1.5 text-xs text-[#7A7E87]">
                        Led by {study.ledBy}
                      </p>
                    </div>

                    <p className="line-clamp-2 rounded-lg bg-paper px-3 py-2 text-xs text-[#5A5D66]">
                      <strong className="font-semibold text-ink">
                        Key Verses:
                      </strong>{" "}
                      {study.verses}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
                    <div className="flex items-center gap-3 text-[#6B707A]">
                      <span>
                        {study.googlePhotosLink ? "Album Ready" : "Study Notes"}
                      </span>
                      {stats && stats.count > 0 && (
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-ink">
                          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                          {stats.average.toFixed(1)} ({stats.count})
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      View Study
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="editorial-card p-10 text-center">
            <p className="text-sm font-semibold text-ink">
              No Bible studies matched your search or filter.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="btn-outline mt-4 inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
