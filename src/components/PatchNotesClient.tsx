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
import type {
  PatchNoteCategory,
  PatchNoteRelease,
} from "@/data/patchNotes";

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
    badgeClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  feature: {
    label: "New Feature",
    badgeClass: "bg-[#FBF0EA] text-copper",
    Icon: Sparkles,
  },
  books: {
    label: "New Books",
    badgeClass: "bg-emerald-50 text-emerald-800",
    Icon: BookOpen,
  },
  content: {
    label: "New Content",
    badgeClass: "bg-well text-ink",
    Icon: FileText,
  },
  improvement: {
    label: "Improvement",
    badgeClass: "bg-paper text-[#466070]",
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
    <div className="space-y-8">
      {/* Filter Controls + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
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
                className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-ink text-white shadow-sm"
                    : "bg-white text-[#466070] shadow-sm hover:bg-well hover:text-ink"
                }`}
              >
                {f.label}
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
            placeholder="Search updates, books, features..."
            aria-label="Search patch notes"
            className="w-full rounded-lg border border-hairline bg-white py-2 pl-10 pr-4 text-sm text-ink placeholder-[#6C8494] focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      <p className="text-xs font-medium text-[#546E7E]">
        Showing {totalMatchingItems}{" "}
        {totalMatchingItems === 1 ? "change" : "changes"} across{" "}
        {filteredReleases.length}{" "}
        {filteredReleases.length === 1 ? "update" : "updates"}
      </p>

      {/* Release Timeline */}
      {filteredReleases.length > 0 ? (
        <div className="space-y-8">
          {filteredReleases.map((release) => (
            <article
              key={release.id}
              className="editorial-card overflow-hidden p-6 sm:p-8"
            >
              {/* Release Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-ink px-3 py-0.5 font-semibold text-white">
                      {release.version}
                    </span>
                    {release.isLatest && (
                      <span className="rounded-full bg-[#FBF0EA] px-2.5 py-0.5 font-semibold text-copper">
                        Latest
                      </span>
                    )}
                    <span className="font-medium text-[#546E7E]">
                      {release.date}
                    </span>
                  </div>
                  <h2 className="font-heading text-2xl font-semibold leading-snug tracking-[-0.015em] text-ink sm:text-[1.75rem]">
                    {release.headline}
                  </h2>
                  <p className="max-w-[65ch] text-sm leading-relaxed text-[#466070]">
                    {release.summary}
                  </p>
                </div>
              </div>

              {/* Release Items */}
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {release.items.map((item, idx) => {
                  const meta = CATEGORY_META[item.category];
                  const Icon = meta.Icon;
                  return (
                    <div
                      key={`${release.id}-${idx}`}
                      className="flex flex-col justify-between gap-3.5 rounded-xl border border-hairline bg-paper/65 p-4 sm:p-5"
                    >
                      <div className="space-y-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                        >
                          <Icon className="h-3 w-3" />
                          <span>{meta.label}</span>
                        </span>
                        <h3 className="font-heading text-lg font-semibold leading-snug text-ink">
                          {item.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#466070]">
                          {item.description}
                        </p>
                      </div>

                      {item.href && item.linkLabel && (
                        <Link
                          href={item.href}
                          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-ink transition hover:text-copper"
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
        <div className="editorial-card p-10 text-center">
          <p className="text-sm font-semibold text-ink">
            No patch notes matched that filter or search.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setSearch("");
            }}
            className="btn-outline mt-4 inline-flex items-center rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Show All Updates
          </button>
        </div>
      )}
    </div>
  );
}
