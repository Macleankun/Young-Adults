import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, FileText } from "lucide-react";
import { BELIEFS } from "@/data/team";

export const metadata: Metadata = {
  title: "Our Beliefs & Values",
  description:
    "How Seventh-day Adventist young adults ground every belief in the Bible, and how Ellen G. White's writings illuminate Scripture for everyday Christian living.",
};

export default function BeliefsPage() {
  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Architectural Manifesto Hero */}
      <section className="w-full bg-[#0A0B0E] pb-16 pt-28 text-white sm:pb-24 sm:pt-36">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-8 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
              Seventh-day Adventist Faith · Rooted in Scripture
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-7xl">
              What We Believe
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
              At Lilongwe Central SDA Church, our faith rests squarely on the
              Bible as God&apos;s inspired Word, pointing us to Jesus Christ in
              everything we study, pray, and live.
            </p>
          </div>

          <a
            href="/books/pdfs/28-fundamental-beliefs.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-copper inline-flex h-12 w-fit shrink-0 items-center gap-2 px-6 text-xs font-bold uppercase tracking-[0.12em]"
          >
            <FileText className="h-4 w-4" />
            <span>28 Fundamental Beliefs PDF</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* Monumental Numbered Pillars on Warm Alabaster (No 3-Box Grid) */}
      <section className="w-full bg-[#F6F2EB] py-16 text-[#111215] sm:py-24">
        <div className="mx-auto max-w-[1180px] divide-y divide-[#D5D1C8] border-y border-[#D5D1C8] px-5 sm:px-8">
          {BELIEFS.map((belief, idx) => (
            <article
              key={belief.title}
              className="grid grid-cols-1 gap-4 py-10 md:grid-cols-[120px_1fr_1.4fr] md:items-baseline md:gap-8"
            >
              <span className="font-display text-5xl font-extrabold italic leading-none text-[#B8281E]/85">
                0{idx + 1}
              </span>
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6D7078]">
                  {belief.verse}
                </p>
                <h2 className="font-display text-3xl font-extrabold uppercase italic tracking-[0.02em] text-[#111215]">
                  {belief.title}
                </h2>
              </div>
              <p className="font-serif text-lg leading-relaxed text-[#33363D]">
                {belief.desc}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Deep Dark Feature Band: Fundamental Belief #18 Bridge to EGW Library */}
      <section className="w-full bg-[#111318] py-16 text-white sm:py-24">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A154]">
              Fundamental Belief #18 · Revelation 12:17 &amp; 19:10
            </p>
            <h2 className="font-display text-4xl font-extrabold uppercase italic leading-[0.95] tracking-[0.02em] text-white sm:text-5xl">
              Scripture &amp; Ellen G. White&apos;s Writings
            </h2>
            <p className="font-serif text-lg leading-relaxed text-white/80">
              While the Bible alone is our supreme standard of faith and
              doctrine, Seventh-day Adventists recognize Ellen G. White&apos;s
              writings as a continuing prophetic voice for the church: a{" "}
              <strong className="font-semibold text-white">
                &ldquo;lesser light to lead men and women to the greater
                light&rdquo;
              </strong>{" "}
              of Scripture.
            </p>
          </div>

          <div className="space-y-4 border border-white/15 bg-white/[0.04] p-7">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F2A154]">
              18 Books Readable In-App
            </p>
            <p className="text-sm leading-relaxed text-white/75">
              Explore <strong>Steps to Christ</strong>,{" "}
              <strong>The Desire of Ages</strong>,{" "}
              <strong>The Great Controversy</strong>, and 15 more classics right
              inside our library with line bookmarks, 3-color highlights, and
              shared Q&amp;A.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/library"
                className="btn-copper inline-flex h-11 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.12em]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Open EGW Library</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/sabbath-school"
                className="inline-flex h-11 items-center gap-2 border border-white/25 px-5 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
              >
                <span>Weekly Study</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
