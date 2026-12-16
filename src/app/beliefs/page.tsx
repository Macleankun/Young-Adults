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
        <h1 className="font-heading text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          Our Beliefs &amp; Values
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#575B64]">
          The core Seventh-day Adventist principles that guide our young adults
          ministry at Lilongwe Central SDA Church.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {BELIEFS.map((belief) => (
          <article
            key={belief.title}
            className="flex flex-col gap-3 border-t-2 border-ink/15 pt-5"
          >
            <h2 className="font-heading text-xl font-bold tracking-[-0.015em] text-ink">
              {belief.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#575B64]">
              {belief.desc}
            </p>
            <span className="mt-auto pt-2 text-xs font-semibold text-gold">
              {belief.verse}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
