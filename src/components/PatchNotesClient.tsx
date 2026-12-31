"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  FileText,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { PatchNoteCategory, PatchNoteRelease } from "@/data/patchNotes";

interface PatchNotesClientProps {
  releases: PatchNoteRelease[];
}

const CATEGORY_FILTERS: {
  id: "all" | PatchNoteCategory;
  label: string;
}[] = [
  { id: "all", label: "All Updates" },
  { id: "feature", label: "New Features" },
  { id: "books", label: "New Books" },
  { id: "content", label: "New Content" },
  { id: "improvement", label: "Improvements" },
];

const CATEGORY_META: Record<
  PatchNoteCategory,
  {
    label: string;
    accent: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  feature: {
    label: "New Feature",
    accent: "text-[#DC3F27]",
    Icon: Sparkles,
  },
  books: {
    label: "New Books",
    accent: "text-emerald-800",
    Icon: BookOpen,
  },
  content: {
    label: "New Content",
    accent: "text-[#111215]",
    Icon: FileText,
  },
  improvement: {
    label: "Improvement",
    accent: "text-[#52555D]",
    Icon: Wrench,
  },
};

export function PatchNotesClient({ releases }: PatchNotesClientProps) {
  const [category, setCategory] = useState<"all" | PatchNoteCategory>("all");
  const [search, setSearch] = useState("");

  const filteredReleases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return releases
      .map((release) => {
        const items = release.items.filter((item) => {
          const matchesCat = category === "all" || item.category === category;
          if (!matchesCat) return false;
          if (!q) return true;
          return (
            item.title.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            release.headline.toLowerCase().includes(q) ||
            release.version.toLowerCase().includes(q)
          );
        });
        return { ...release, items };
      })
      .filter((release) => release.items.length > 0);
  }, [releases, category, search]);

  const totalMatchingItems = filteredReleases.reduce(
    (sum, r) => sum + r.items.length,
    0
  );

  return (
    <div className="space-y-10">
      {/* Underlined Filter Tabs + Search */}
      <div className="flex flex-col gap-5 border-b border-[#D5D1C8] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="no-scrollbar flex items-center gap-6 overflow-x-auto"
          role="group"
          aria-label="Filter patch notes by type"
        >
          {CATEGORY_FILTERS.map((f) => {
            const active = category === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setCategory(f.id)}
                className={`relative shrink-0 whitespace-nowrap pb-2 text-xs font-bold uppercase tracking-[0.12em] transition ${
                  active
                    ? "text-[#111215]"
                    : "text-[#6D7078] hover:text-[#111215]"
                }`}
              >
                {f.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#DC3F27]" />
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
            placeholder="Search updates, books, features..."
            aria-label="Search patch notes"
            className="w-full border border-[#D5D1C8] bg-white py-2 pl-9 pr-4 text-sm text-[#111215] placeholder-[#7B7E86] focus:border-[#111215] focus:outline-none"
          />
        </div>
      </div>

      <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#6D7078]">
        Showing {totalMatchingItems}{" "}
        {totalMatchingItems === 1 ? "change" : "changes"} across{" "}
        {filteredReleases.length}{" "}
        {filteredReleases.length === 1 ? "release" : "releases"}
      </p>

      {/* Open Architectural Release Ledger */}
      {filteredReleases.length > 0 ? (
        <div className="divide-y divide-[#D5D1C8] border-b border-[#D5D1C8]">
          {filteredReleases.map((release) => (
            <article
              key={release.id}
              className="grid grid-cols-1 gap-8 py-10 first:pt-2 lg:grid-cols-[0.34fr_0.66fr]"
            >
              {/* Sticky Left Release Column */}
              <div className="space-y-2.5 lg:sticky lg:top-24 lg:self-start">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em]">
                  <span className="bg-[#0A0B0E] px-2.5 py-1 text-white">
                    {release.version}
                  </span>
                  {release.isLatest && (
                    <span className="bg-[#DC3F27] px-2.5 py-1 text-white">
                      Latest
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#6D7078]">
                  {release.date}
                </p>
                <h2 className="font-display text-3xl font-extrabold uppercase italic leading-[0.98] text-[#111215]">
                  {release.headline}
                </h2>
                <p className="text-sm leading-relaxed text-[#52555D]">
                  {release.summary}
                </p>
              </div>

              {/* Right Release Entries */}
              <div className="divide-y divide-[#E2DFD7] border-t border-[#E2DFD7] lg:border-t-0">
                {release.items.map((item, idx) => {
                  const meta = CATEGORY_META[item.category];
                  const Icon = meta.Icon;
                  return (
                    <div
                      key={`${release.id}-${idx}`}
                      className="space-y-2 py-5 first:pt-0"
                    >
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${meta.accent}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{meta.label}</span>
                      </span>
                      <h3 className="text-lg font-bold leading-snug text-[#111215]">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#52555D]">
                        {item.description}
                      </p>
                      {item.href && item.linkLabel && (
                        <Link
                          href={item.href}
                          className="inline-flex items-center gap-1.5 pt-1 text-xs font-bold uppercase tracking-[0.1em] text-[#111215] transition hover:text-[#DC3F27]"
                        >
                          <span>{item.linkLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="border border-[#D5D1C8] bg-white p-12 text-center">
          <p className="font-display text-2xl font-extrabold uppercase italic text-[#111215]">
            No patch notes matched
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setSearch("");
            }}
            className="btn-ink mt-4 inline-flex h-10 items-center px-5 text-xs font-bold uppercase tracking-[0.12em]"
          >
            Show All Updates
          </button>
        </div>
      )}
    </div>
  );
}
