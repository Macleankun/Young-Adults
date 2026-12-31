import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PatchNotesClient } from "@/components/PatchNotesClient";
import { EGW_BOOKS } from "@/data/egw";
import { PATCH_NOTES } from "@/data/patchNotes";
import { STUDIES } from "@/data/studies";

export const metadata: Metadata = {
  title: "Patch Notes",
  description:
    "See what's new on the Lilongwe Central SDA Young Adults website: new features, Ellen G. White books, Bible study updates, and site improvements.",
};

export default function PatchNotesPage() {
  const totalChanges = PATCH_NOTES.reduce(
    (sum, release) => sum + release.items.length,
    0
  );

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Dark Changelog Header */}
      <section className="w-full bg-[#0A0B0E] pb-14 pt-28 text-white sm:pb-18 sm:pt-36">
        <div className="mx-auto flex max-w-[1180px] flex-col justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-white/60 transition hover:text-[#B8281E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Front Page</span>
            </Link>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
              What&apos;s New on the Site
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] text-white sm:text-7xl">
              Patch Notes
            </h1>
            <p className="text-sm leading-relaxed text-white/70 sm:text-base">
              A member-facing log of new features, Ellen G. White books, Bible
              study sessions, and reading improvements across the site.
            </p>
          </div>

          <dl className="flex flex-wrap items-center gap-8 border-t border-white/15 pt-5 text-xs font-bold uppercase tracking-[0.12em] lg:border-t-0 lg:pt-0">
            <div>
              <dt className="text-white/45">Updates</dt>
              <dd className="font-display mt-0.5 text-3xl font-extrabold tabular-nums text-white">
                {totalChanges}
              </dd>
            </div>
            <div>
              <dt className="text-white/45">Books</dt>
              <dd className="font-display mt-0.5 text-3xl font-extrabold tabular-nums text-white">
                {EGW_BOOKS.length}
              </dd>
            </div>
            <div>
              <dt className="text-white/45">Studies</dt>
              <dd className="font-display mt-0.5 text-3xl font-extrabold tabular-nums text-white">
                {STUDIES.length}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="w-full bg-[#F6F2EB] py-14 text-[#111215] sm:py-20">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <PatchNotesClient releases={PATCH_NOTES} />
        </div>
      </section>
    </div>
  );
}
