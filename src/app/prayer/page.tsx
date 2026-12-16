import type { Metadata } from "next";
import { PrayerWall } from "@/components/PrayerWall";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { listPublicPrayers } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prayer Request Wall",
  description:
    "Share an anonymous or named prayer request with Lilongwe Central SDA Young Adults publicly on the Prayer Wall or privately to ministry leaders.",
};

export default async function PrayerPage() {
  const initialPrayers = await listPublicPrayers();

  return (
    <div className="animate-fade-up flex flex-col gap-9">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
            Prayer Request Wall
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#575B64]">
            Share a prayer request publicly so the group can pray with you, or
            send it privately to our ministry leaders.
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
