"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookMarked, Search, Star } from "lucide-react";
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
      {/* Filter chips + smooth search input */}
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
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "border-amber-500/50 bg-amber-500/15 text-amber-400"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {f.id === "all" ? `All (${studies.length})` : f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, topic, leader, or verse..."
            aria-label="Search Bible studies"
            className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
          <BookMarked className="h-4 w-4 text-amber-400" />
          Bible Studies ({filtered.length})
        </h2>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((study) => {
              const stats = ratingsMap[`study:${study.id}`];
              return (
                <Link
                  key={study.id}
                  href={`/studies/${study.id}`}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-xl transition hover:-translate-y-0.5 hover:border-amber-500/45"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                          {study.topic}
                        </span>
                        {study.tag && (
                          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                            {study.tag}
                          </span>
                        )}
                        {study.isPopular && (
                          <span className="rounded-md border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                            Most Popular
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-bold text-slate-400">
                        {study.date}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-lg font-extrabold leading-snug text-white transition group-hover:text-amber-300">
                        {study.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-amber-200/85">
                        {study.subheading}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-400">
                        Led by: {study.ledBy}
                      </p>
                    </div>

                    <p className="line-clamp-2 text-xs text-slate-300">
                      Key Verses: {study.verses}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3.5 text-xs">
                    <div className="flex items-center gap-3 text-slate-400">
                      <span>
                        {study.googlePhotosLink ? "Album Ready" : "Study Notes"}
                      </span>
                      {stats && stats.count > 0 && (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-400">
                          <Star className="h-3.5 w-3.5 fill-amber-400" />
                          {stats.average.toFixed(1)} ({stats.count})
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 font-extrabold text-amber-400">
                      View Study
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8 text-center">
            <p className="text-sm font-bold text-slate-300">
              No Bible studies matched your search or filter.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-3 inline-flex items-center rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-extrabold text-amber-400 hover:bg-amber-500/20"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
