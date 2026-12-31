import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, FileText, Sparkles } from "lucide-react";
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
    <div className="animate-fade-up flex flex-col gap-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#466070] transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Editorial Header */}
      <section className="flex flex-col gap-6 border-b border-hairline pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-copper">
            <Sparkles className="h-3.5 w-3.5" />
            <span>What&apos;s New on the Site</span>
          </p>
          <h1 className="font-heading text-4xl font-semibold tracking-[-0.025em] text-ink sm:text-[3rem]">
            Patch Notes
          </h1>
          <p className="text-[15.5px] leading-relaxed text-[#3C5565]">
            A simple log of new features, Ellen G. White books, Bible study
            sessions, and reading improvements added for our Young Adults
            community.
          </p>
        </div>

        {/* Grounded Summary Stats */}
        <dl className="grid grid-cols-3 gap-4 sm:gap-6">
          <div className="editorial-card px-4 py-3">
            <dt className="flex items-center gap-1 text-[11px] font-medium text-[#546E7E]">
              <Sparkles className="h-3 w-3 text-copper" />
              <span>Updates</span>
            </dt>
            <dd className="mt-1 font-heading text-xl font-semibold tabular-nums text-ink">
              {totalChanges}
            </dd>
          </div>
          <div className="editorial-card px-4 py-3">
            <dt className="flex items-center gap-1 text-[11px] font-medium text-[#546E7E]">
              <BookOpen className="h-3 w-3 text-emerald-700" />
              <span>Books</span>
            </dt>
            <dd className="mt-1 font-heading text-xl font-semibold tabular-nums text-ink">
              {EGW_BOOKS.length}
            </dd>
          </div>
          <div className="editorial-card px-4 py-3">
            <dt className="flex items-center gap-1 text-[11px] font-medium text-[#546E7E]">
              <FileText className="h-3 w-3 text-ink" />
              <span>Studies</span>
            </dt>
            <dd className="mt-1 font-heading text-xl font-semibold tabular-nums text-ink">
              {STUDIES.length}
            </dd>
          </div>
        </dl>
      </section>

      <PatchNotesClient releases={PATCH_NOTES} />
    </div>
  );
}
