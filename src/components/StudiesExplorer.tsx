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
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-hairline bg-white text-[#575B64] hover:border-ink hover:text-ink"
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
            placeholder="Search title, leader, or verse..."
            aria-label="Search Bible studies"
            className="w-full rounded-lg border border-hairline bg-white py-2 pl-10 pr-4 text-sm text-ink placeholder-[#8A8E96] focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs font-medium text-[#6B707A]">
          <span>Showing {filtered.length} sessions</span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((study) => {
              const stats = ratingsMap[`study:${study.id}`];
              return (
                <Link
                  key={study.id}
                  href={`/studies/${study.id}`}
                  className="editorial-card editorial-card-interactive group flex flex-col justify-between gap-4 p-5 sm:p-6"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-gold">
                        {study.topic}
                      </span>
                      <span className="tabular-nums text-[#6B707A]">
                        {study.date}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-heading text-lg font-bold leading-snug tracking-[-0.015em] text-ink transition group-hover:text-crimson">
                        {study.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#575B64]">
                        {study.subheading}
                      </p>
                      <p className="mt-1.5 text-xs text-[#6B707A]">
                        Led by {study.ledBy}
                      </p>
                    </div>

                    <p className="line-clamp-2 rounded-lg bg-paper px-3 py-2 text-xs text-[#575B64]">
                      <strong className="font-semibold text-ink">
                        Key Verses:
                      </strong>{" "}
                      {study.verses}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3.5 text-xs">
                    <div className="flex items-center gap-3 text-[#6B707A]">
                      <span>
                        {study.googlePhotosLink ? "Photos available" : "Study notes"}
                      </span>
                      {stats && stats.count > 0 && (
                        <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink">
                          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                          {stats.average.toFixed(1)} ({stats.count})
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-ink">
                      Open Study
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
