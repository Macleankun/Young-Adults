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
    <div className="animate-fade-up flex flex-col gap-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:items-start">
        <header className="space-y-5 lg:sticky lg:top-28">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-copper">
              Rooted in Scripture
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.5rem]">
              Our Beliefs &amp; Values
            </h1>
            <p className="text-sm leading-relaxed text-[#466070]">
              As Seventh-day Adventists at Lilongwe Central SDA Church, our
              faith rests squarely on the Bible as God&apos;s inspired Word,
              pointing us to Jesus Christ in everything we study and live.
            </p>
          </div>

          <div className="editorial-card space-y-3 p-5">
            <p className="text-xs font-semibold text-copper">
              Official Study Booklet
            </p>
            <h2 className="font-heading text-lg font-semibold text-ink">
              28 Fundamental Beliefs
            </h2>
            <p className="text-xs leading-relaxed text-[#466070]">
              Read or download the full 11-page Seventh-day Adventist 28
              Fundamental Beliefs reference booklet from our ministry library.
            </p>
            <a
              href="/books/pdfs/28-fundamental-beliefs.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ink inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Read 28 Beliefs PDF</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <div className="divide-y divide-hairline border-t border-hairline lg:border-t-0">
          {BELIEFS.map((belief, idx) => (
            <article
              key={belief.title}
              className={`flex flex-col gap-3 ${idx === 0 ? "pb-8" : "py-8"}`}
            >
              <span className="text-xs font-semibold text-copper">
                {belief.verse}
              </span>
              <h2 className="font-heading text-2xl font-semibold text-ink">
                {belief.title}
              </h2>
              <p className="max-w-[58ch] text-[15.5px] leading-relaxed text-[#3C5565]">
                {belief.desc}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* Clear Bridge Between Beliefs (Bible) & The Ellen G. White Library */}
      <section className="editorial-card grid grid-cols-1 gap-6 border-l-4 border-copper p-6 sm:p-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-copper">
            Fundamental Belief #18 · The Gift of Prophecy (Revelation 12:17; 19:10)
          </p>
          <h2 className="font-heading text-2xl font-semibold text-ink sm:text-[1.8rem]">
            How Scripture &amp; Ellen G. White&apos;s Writings Work Together
          </h2>
          <p className="max-w-[64ch] text-[15px] leading-relaxed text-[#3C5565]">
            While the Bible alone is our supreme standard of faith and doctrine,
            Seventh-day Adventists recognize Ellen G. White&apos;s writings as a
            continuing prophetic voice for the church: a{" "}
            <strong className="font-semibold text-ink">
              &ldquo;lesser light to lead men and women to the greater light&rdquo;
            </strong>{" "}
            of Scripture. Her books deepen our understanding of God&apos;s love,
            the life of Jesus, health, relationships, and end-time prophecy.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl bg-paper p-5">
          <p className="text-xs font-semibold text-ink">
            Ready to explore her writings directly?
          </p>
          <p className="text-xs leading-relaxed text-[#466070]">
            All 18 foundational books (including Steps to Christ, The Desire of
            Ages, and The Great Controversy) are readable inside our built-in
            library with highlights, notes, and Q&amp;A.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/library"
              className="btn-copper inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Explore EGW Library</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
