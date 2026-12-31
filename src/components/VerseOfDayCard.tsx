"use client";

import { useState } from "react";
import { Image as ImageIcon, Sparkles } from "lucide-react";
import { StoryCardModal, type StoryCardPayload } from "./StoryCardModal";

const DAILY_VERSES = [
  {
    text: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.",
    ref: "Psalm 34:18",
  },
  {
    text: "Do not conform to the pattern of this world, but be transformed by the renewing of your mind.",
    ref: "Romans 12:2",
  },
  {
    text: "I have come that they may have life, and have it to the full.",
    ref: "John 10:10",
  },
  {
    text: "Can two walk together, unless they are agreed?",
    ref: "Amos 3:3",
  },
  {
    text: "The joy of the Lord is your strength.",
    ref: "Nehemiah 8:10",
  },
  {
    text: "Carry each other’s burdens, and in this way you will fulfill the law of Christ.",
    ref: "Galatians 6:2",
  },
  {
    text: "Come to me, all you who are weary and burdened, and I will give you rest.",
    ref: "Matthew 11:28",
  },
  {
    text: "But Daniel resolved not to defile himself with the royal food and wine.",
    ref: "Daniel 1:8",
  },
  {
    text: "And we all, who with unveiled faces contemplate the Lord’s glory, are being transformed into his image.",
    ref: "2 Corinthians 3:18",
  },
  {
    text: "My grace is sufficient for you, for my power is made perfect in weakness.",
    ref: "2 Corinthians 12:9",
  },
  {
    text: "Trust in the Lord with all your heart and lean not on your own understanding.",
    ref: "Proverbs 3:5",
  },
  {
    text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
    ref: "Joshua 1:9",
  },
  {
    text: "Let no one despise you for your youth, but set the believers an example in speech, in conduct, in love, in faith, in purity.",
    ref: "1 Timothy 4:12",
  },
  {
    text: "The prayer of a righteous person is powerful and effective.",
    ref: "James 5:16",
  },
];

export function VerseOfDayCard({ dayIndex }: { dayIndex: number }) {
  const [modalPayload, setModalPayload] = useState<StoryCardPayload | null>(
    null
  );
  const verse = DAILY_VERSES[Math.abs(dayIndex) % DAILY_VERSES.length];

  return (
    <>
      <div className="mt-8 flex flex-col items-start justify-between gap-5 border-t border-white/15 pt-7 sm:flex-row sm:items-center">
        <div className="max-w-3xl space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#F2A154]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Verse of the Day · {verse.ref}</span>
          </p>
          <p className="font-serif text-lg italic leading-relaxed text-white/95 sm:text-xl">
            &ldquo;{verse.text}&rdquo;
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setModalPayload({
              eyebrow: "Verse of the Day",
              quote: verse.text,
              attribution: verse.ref,
            })
          }
          className="inline-flex h-10 shrink-0 items-center gap-2 border border-[#F2A154]/50 bg-[#F2A154]/10 px-4 text-xs font-bold uppercase tracking-[0.12em] text-[#F2A154] transition hover:bg-[#F2A154] hover:text-[#0A0B0E]"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>Create Story Card</span>
        </button>
      </div>

      <StoryCardModal
        payload={modalPayload}
        onClose={() => setModalPayload(null)}
      />
    </>
  );
}
