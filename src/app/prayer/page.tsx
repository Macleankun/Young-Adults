import type { Metadata } from "next";
import { PrayerWall } from "@/components/PrayerWall";
import { ShareWhatsAppButton } from "@/components/ShareWhatsAppButton";
import { listPublicPrayers } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prayer Sanctuary",
  description:
    "Gather around the prayer fire at Lilongwe Central SDA Young Adults. Leave a glowing prayer request publicly or privately with ministry leaders.",
};

export default async function PrayerPage() {
  const initialPrayers = await listPublicPrayers();

  return (
    <div className="relative flex w-full flex-col overflow-hidden bg-[#060608] text-white">
      {/* Subtle Ambient Warm Hearth Glow Across the Entire Night Sanctuary */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(245,158,11,0.14),rgba(220,63,39,0.06)_36%,transparent_68%)]"
      />

      {/* Sanctuary Header */}
      <section className="relative z-10 w-full pb-6 pt-28 sm:pt-36">
        <div className="mx-auto flex max-w-[1260px] flex-col justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-400">
              Galatians 6:2 · Gather Around the Light
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] tracking-[0.01em] text-white sm:text-7xl">
              Prayer Sanctuary
            </h1>
            <p className="text-sm leading-relaxed text-white/65 sm:text-base">
              Leave your prayer or praise around the sanctuary fire. Every time
              someone taps &ldquo;I Prayed,&rdquo; the light behind your prayer
              shines brighter.
            </p>
          </div>

          <ShareWhatsAppButton
            message="Need prayer? Gather around the Prayer Sanctuary fire and share a request with LCC Young Adults:"
            path="/prayer"
            targetId="prayer-wall"
            trackLabel="Shared Prayer Wall on WhatsApp"
          />
        </div>
      </section>

      <section className="relative z-10 w-full pb-20 pt-4 sm:pb-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <PrayerWall initialPrayers={initialPrayers} />
        </div>
      </section>
    </div>
  );
}
