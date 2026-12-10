import type { Metadata } from "next";
import { HandHeart } from "lucide-react";
import { PrayerWall } from "@/components/PrayerWall";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { listPublicPrayers } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prayer Request Wall",
  description:
    "Share an anonymous or named prayer request with Lilongwe Central SDA Young Adults — publicly on the Prayer Wall or privately to our ministry leaders.",
};

export default async function PrayerPage() {
  const initialPrayers = await listPublicPrayers();

  return (
    <div className="animate-fade-up flex flex-col gap-7">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
            <HandHeart className="h-6 w-6 text-purple-400" />
            Prayer Request Wall
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Lift one another up in prayer — post anonymously to the wall or send
            a private request straight to our leaders.
          </p>
        </div>
        <ShareWhatsAppButton
          message="Need prayer? Share a prayer request or pray for someone on the LCC Young Adults Prayer Wall:"
          path="/prayer"
          targetId="prayer-wall"
          trackLabel="Shared Prayer Wall on WhatsApp"
        />
      </header>

      <PrayerWall initialPrayers={initialPrayers} />
    </div>
  );
}
