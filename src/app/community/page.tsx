import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Sun } from "lucide-react";
import { BurdenBasket } from "@/components/BurdenBasket";
import { CommunityBoardClient } from "@/components/CommunityBoardClient";
import { SabbathCheckIn } from "@/components/SabbathCheckIn";
import { WeeklyPulsePoll } from "@/components/WeeklyPulsePoll";
import { COMMUNITY_POLLS } from "@/data/polls";
import {
  getAllPollTallies,
  getUpcomingSabbathKey,
  listCommunityPosts,
  listWeeklyCheckIns,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community Answers & Q&A Board",
  description:
    "Read and reply to Sabbath School reflections, Ellen G. White book thoughts and questions, and Bible study icebreaker responses from Lilongwe Central SDA Young Adults.",
};

export default async function CommunityPage() {
  const weekKey = getUpcomingSabbathKey();
  const [initialPosts, pollTallies, weeklyCheckIns] = await Promise.all([
    listCommunityPosts({ limit: 140 }),
    getAllPollTallies(COMMUNITY_POLLS.map((p) => p.id)),
    listWeeklyCheckIns(weekKey),
  ]);

  const burdenSlips = initialPosts.filter((p) => p.kind === "burden-basket");

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Dark Forum Header */}
      <section className="w-full bg-[#0A0B0E] pb-14 pt-28 text-white sm:pb-18 sm:pt-36">
        <div className="mx-auto flex max-w-[1180px] flex-col justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
              Shared Fellowship &amp; Study Exchange
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] text-white sm:text-7xl">
              Community Q&amp;A Board
            </h1>
            <p className="text-sm leading-relaxed text-white/70 sm:text-base">
              Read how others answered this week&apos;s Sabbath School prompts,
              share thoughts on Ellen G. White books, or post an anonymous
              question for the group to explore together.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/sabbath-school"
              className="inline-flex h-10 items-center gap-2 border border-white/25 bg-white/5 px-4 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
            >
              <Sun className="h-3.5 w-3.5 text-[#B8281E]" />
              <span>Sabbath School</span>
            </Link>
            <Link
              href="/library"
              className="inline-flex h-10 items-center gap-2 border border-white/25 bg-white/5 px-4 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#B8281E]" />
              <span>EGW Library</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Sabbath Week Mood Check-In Pulse */}
      <SabbathCheckIn
        initialCheckIns={weeklyCheckIns}
        weekKey={weekKey}
        variant="paper"
      />

      {/* Open Broadsheet Exchange Body */}
      <section className="w-full bg-[#F6F2EB] py-14 text-[#111215] sm:py-16">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <CommunityBoardClient initialPosts={initialPosts} />
        </div>
      </section>

      {/* Anonymous Real-Talk Burden Basket */}
      <BurdenBasket initialSlips={burdenSlips} weekKey={weekKey} />

      {/* Live Sabbath Circle Polls */}
      <WeeklyPulsePoll initialTallies={pollTallies} />
    </div>
  );
}
