import type { Metadata } from "next";
import { MapPin, Phone } from "lucide-react";
import { AyEmblem } from "@/components/AyEmblem";
import { TrackedExternalLink } from "@/components/TrackedLink";
import { VENUES } from "@/data/site";
import { LEADERS } from "@/data/team";
import { getResolvedAssets } from "@/lib/assets";

export const metadata: Metadata = {
  title: "About Us & Leadership Team",
  description:
    "Meet the leaders and active members serving the Young Adults Youth Ministry at Lilongwe Central SDA Church.",
};

export default function AboutPage() {
  const assets = getResolvedAssets();

  return (
    <div className="flex w-full flex-col">
      {/* Full-Bleed Dark Studio Masthead */}
      <section className="relative w-full overflow-hidden bg-[#0A0B0E] pb-16 pt-28 text-white sm:pb-24 sm:pt-36">
        <img
          src="/images/gallery/standing-firm-1.webp"
          alt="Lilongwe Central SDA Young Adults gathering"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0B0E] via-[#0A0B0E]/75 to-[#0A0B0E]/60"
        />

        <div className="relative z-10 mx-auto grid max-w-[1360px] grid-cols-1 items-end gap-10 px-5 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F2A154]">
              Lilongwe Central SDA · Area 14
            </p>
            <h1 className="font-display text-5xl font-extrabold uppercase italic leading-[0.92] text-white sm:text-7xl">
              About Young Adults
            </h1>
            <p className="max-w-[56ch] text-sm leading-relaxed text-white/75 sm:text-base">
              We are a community of young adults at Lilongwe Central SDA Church
              focused on honest Bible study, Spirit of Prophecy reading, mental
              well-being, prayer, and genuine friendship every Sabbath.
            </p>
            <TrackedExternalLink
              href={VENUES.church.mapsUrl}
              eventName="open_directions"
              targetId="church-about"
              label="Google Maps: Lilongwe Central SDA Church"
              className="btn-copper inline-flex h-11 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.12em]"
            >
              <MapPin className="h-4 w-4" />
              <span>Area 14 Directions</span>
            </TrackedExternalLink>
          </div>

          <div className="flex items-center gap-4 border border-white/15 bg-white/[0.05] p-6 backdrop-blur-sm">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden bg-white p-1.5">
              <AyEmblem logoSrc={assets.logo} />
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
                Lilongwe Central SDA
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/65">
                Area 14, Lilongwe, Malawi. Weekly Sabbath worship, afternoon
                Bible circles under the trees, and youth outreach.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sharp Typographic Leadership Roster */}
      <section className="w-full bg-[#F6F2EB] py-16 text-[#111215] sm:py-24">
        <div className="mx-auto max-w-[1360px] space-y-10 px-5 sm:px-8">
          <div className="border-b border-[#D5D1C8] pb-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B8281E]">
              Serving the Ministry
            </p>
            <h2 className="font-display mt-1 text-4xl font-extrabold uppercase italic text-[#111215] sm:text-5xl">
              Leadership &amp; Team
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {LEADERS.map((leader, idx) => {
              const photoSrc = assets.leaders[leader.slug];
              return (
                <article
                  key={leader.slug}
                  className="flex flex-col justify-between gap-6 border border-[#D5D1C8] bg-white p-7"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        {photoSrc ? (
                          <img
                            src={photoSrc}
                            alt={leader.name}
                            className="h-14 w-14 shrink-0 object-cover"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="font-display flex h-14 w-14 shrink-0 items-center justify-center bg-[#0A0B0E] text-xl font-extrabold uppercase tracking-wider text-white"
                          >
                            {leader.initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-display text-2xl font-extrabold uppercase italic leading-tight text-[#111215]">
                            {leader.name}
                          </h3>
                          <p className="mt-0.5 text-xs font-bold uppercase tracking-[0.1em] text-[#B8281E]">
                            {leader.role}
                          </p>
                        </div>
                      </div>
                      <span className="font-display text-lg font-extrabold tabular-nums text-[#C5C1B8]">
                        0{idx + 1}
                      </span>
                    </div>

                    {leader.statusNote && (
                      <p className="inline-block border-l-2 border-emerald-700 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                        {leader.statusNote}
                      </p>
                    )}

                    <p className="text-sm leading-relaxed text-[#52555D]">
                      {leader.bio}
                    </p>
                  </div>

                  {leader.phone && leader.tel && (
                    <div className="border-t border-[#E6E3DC] pt-4">
                      <TrackedExternalLink
                        href={`tel:${leader.tel}`}
                        eventName="call_leader_phone"
                        targetId={leader.slug}
                        label={`Called Leader: ${leader.name}`}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] tabular-nums text-[#111215] transition hover:text-[#B8281E]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#B8281E]" />
                        <span>{leader.phone}</span>
                      </TrackedExternalLink>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
