import type { Metadata } from "next";
import { PrayerWall } from "@/components/PrayerWall";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { listPublicPrayers } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prayer Request Wall",
  description:
    "A quiet sanctuary to share an anonymous or named prayer request publicly on the Prayer Wall or privately with ministry leaders.",
};

export default async function PrayerPage() {
  const initialPrayers = await listPublicPrayers();

  return (
    <div className="flex w-full flex-col bg-[#0A0B0E] text-white">
      {/* Candlelit Dark Sanctuary Hero */}
      <section className="relative w-full overflow-hidden border-b border-white/10 bg-[radial-gradient(circle_at_75%_15%,rgba(220,63,39,0.18),transparent_48%),#0A0B0E] pb-12 pt-28 sm:pb-16 sm:pt-36">
        <div className="mx-auto flex max-w-[1180px] flex-col justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F27D63]">
              Galatians 6:2 · Bear One Another&apos;s Burdens
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-7xl">
              Prayer Sanctuary
            </h1>
            <p className="text-sm leading-relaxed text-white/70 sm:text-base">
              A quiet space to lift one another up. Leave an anonymous or named
              request on the wall, or send a private prayer straight to our
              ministry leaders.
            </p>
          </div>

          <ShareWhatsAppButton
            message="Need prayer? Share a prayer request or pray for someone on the LCC Young Adults Prayer Wall:"
            path="/prayer"
            targetId="prayer-wall"
            trackLabel="Shared Prayer Wall on WhatsApp"
          />
        </div>
      </section>

      <section className="w-full py-12 sm:py-16">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
          <PrayerWall initialPrayers={initialPrayers} />
        </div>
      </section>
    </div>
  );
}
