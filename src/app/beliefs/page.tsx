import type { Metadata } from "next";
import { BELIEFS } from "@/data/team";

export const metadata: Metadata = {
  title: "Our Beliefs & Values",
  description:
    "The foundational principles and doctrines that guide our Seventh-day Adventist young adult ministry at Lilongwe Central SDA Church.",
};

export default function BeliefsPage() {
  return (
    <div className="animate-fade-up flex flex-col gap-9">
      <header className="border-b border-hairline pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
          Foundations
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.035em] text-ink sm:text-4xl">
          Our Beliefs &amp;{" "}
          <span className="font-serif font-normal italic">Values</span>
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#5A5D66]">
          The foundational principles and doctrines that guide our Seventh-day
          Adventist young adult ministry at Lilongwe Central SDA Church.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {BELIEFS.map((belief, idx) => (
          <article
            key={belief.title}
            className="editorial-card flex flex-col gap-4 p-7"
          >
            <span className="font-mono text-xs font-semibold text-gold">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <h2 className="text-xl font-bold tracking-[-0.02em] text-ink">
              {belief.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#5A5D66]">
              {belief.desc}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
