import type { Metadata } from "next";
import { BELIEFS } from "@/data/team";

export const metadata: Metadata = {
  title: "Our Beliefs & Values",
  description:
    "The foundational principles and doctrines that guide our Seventh-day Adventist young adult ministry at Lilongwe Central SDA Church.",
};

export default function BeliefsPage() {
  return (
    <div className="animate-fade-up grid grid-cols-1 gap-10 lg:grid-cols-[0.36fr_0.64fr] lg:items-start">
      <header className="space-y-3 lg:sticky lg:top-32">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.5rem]">
          Our Beliefs &amp; Values
        </h1>
        <p className="text-sm leading-relaxed text-[#466070]">
          The core Seventh-day Adventist principles that shape our Bible
          studies, fellowship, and community life at Lilongwe Central SDA
          Church.
        </p>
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
            <p className="max-w-[58ch] text-[15px] leading-relaxed text-[#3C5565]">
              {belief.desc}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
