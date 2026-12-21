import type { Metadata } from "next";
import { CommunityBoardClient } from "@/components/CommunityBoardClient";
import { listCommunityPosts } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community Answers & Q&A Board",
  description:
    "Read and reply to Sabbath School reflections, Ellen G. White book thoughts and questions, and Bible study icebreaker responses from Lilongwe Central SDA Young Adults.",
};

export default async function CommunityPage() {
  const initialPosts = await listCommunityPosts({ limit: 120 });

  return (
    <div className="animate-fade-up flex flex-col gap-10">
      <header className="space-y-2 border-b border-hairline pb-6">
        <p className="text-xs font-semibold text-copper">
          Shared Fellowship &amp; Study Board
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.025em] text-ink sm:text-[2.5rem]">
          Community Answers &amp; Q&amp;A Board
        </h1>
        <p className="max-w-[60ch] text-sm leading-relaxed text-[#466070]">
          See how others answered this week&apos;s Sabbath School questions,
          share thoughts on Ellen G. White books, or ask a question for the
          community to answer together.
        </p>
      </header>

      <CommunityBoardClient initialPosts={initialPosts} />
    </div>
  );
}
