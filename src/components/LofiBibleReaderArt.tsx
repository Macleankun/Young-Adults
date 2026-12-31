"use client";

import { Headphones, SkipForward, Square } from "lucide-react";
import { useChristianLofi } from "./ChristianLofiProvider";

interface LofiBibleReaderArtProps {
  className?: string;
  caption?: string;
  showMusicControl?: boolean;
}

/**
 * Seamless looping lo-fi study animation inspired by calm streamer waiting screens:
 * A young adult peacefully reading Scripture under a warm Sunset Amber desk lamp,
 * turning a Bible page every 5 seconds with rising mug steam, twinkling night stars,
 * feathered edges that melt directly into the Obsidian dark surface, and an integrated
 * Christian Lo-Fi hymns & worship music player.
 */
export function LofiBibleReaderArt({
  className = "",
  caption,
  showMusicControl = true,
}: LofiBibleReaderArtProps) {
  const { playing, currentStation, togglePlay, nextStation, stop } =
    useChristianLofi();

  return (
    <div
      className={`relative select-none ${className}`}
      aria-label="Looping illustration of a young adult peacefully reading the Bible under a warm desk lamp, turning a page every 5 seconds"
      role="img"
    >
      <div
        className="relative overflow-hidden"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse 94% 90% at 50% 50%, #000 62%, rgba(0,0,0,0.6) 82%, transparent 100%)",
          maskImage:
            "radial-gradient(ellipse 94% 90% at 50% 50%, #000 62%, rgba(0,0,0,0.6) 82%, transparent 100%)",
        }}
      >
        <svg
          viewBox="0 0 460 250"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-full"
        >
          <defs>
            {/* Warm night room ambient glow */}
            <radialGradient
              id="lofiRoomGlow"
              cx="50%"
              cy="70%"
              r="65%"
              fx="46%"
              fy="65%"
            >
              <stop offset="0%" stopColor="#F2A154" stopOpacity="0.22" />
              <stop offset="48%" stopColor="#B8281E" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#0E1015" stopOpacity="0" />
            </radialGradient>

            {/* Night window sky gradient */}
            <linearGradient
              id="lofiNightSky"
              x1="360"
              y1="16"
              x2="360"
              y2="136"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#090C16" />
              <stop offset="65%" stopColor="#171929" />
              <stop offset="100%" stopColor="#2A2029" />
            </linearGradient>

            {/* Desk lamp volumetric amber light cone */}
            <linearGradient
              id="lofiLampBeam"
              x1="126"
              y1="82"
              x2="248"
              y2="218"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F2A154" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#F2A154" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#F2A154" stopOpacity="0" />
            </linearGradient>

            {/* Open Bible warm page glow */}
            <radialGradient id="lofiBookGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#F2A154" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#F2A154" stopOpacity="0" />
            </radialGradient>

            {/* Hoodie warm lit gradient */}
            <linearGradient
              id="lofiHoodie"
              x1="165"
              y1="118"
              x2="262"
              y2="205"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#B8281E" />
              <stop offset="55%" stopColor="#7A1D18" />
              <stop offset="100%" stopColor="#2E1316" />
            </linearGradient>

            {/* Desk wood gradient */}
            <linearGradient
              id="lofiDesk"
              x1="40"
              y1="204"
              x2="420"
              y2="246"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#262123" />
              <stop offset="48%" stopColor="#322723" />
              <stop offset="100%" stopColor="#16171E" />
            </linearGradient>

            <clipPath id="lofiWindowClip">
              <rect x="288" y="18" width="138" height="114" rx="4" />
            </clipPath>
          </defs>

          {/* Ambient Hearth Room Wash */}
          <rect x="0" y="0" width="460" height="250" fill="url(#lofiRoomGlow)" />

          {/* NIGHT WINDOW (Right Background — Lilongwe Evening Sky) */}
          <g>
            <rect
              x="286"
              y="16"
              width="142"
              height="118"
              rx="5"
              fill="#171922"
              stroke="#2C2E3A"
              strokeWidth="1.5"
            />
            <g clipPath="url(#lofiWindowClip)">
              <rect
                x="288"
                y="18"
                width="138"
                height="114"
                fill="url(#lofiNightSky)"
              />

              {/* Crescent Moon */}
              <path
                d="M398 35C392.5 36 389 41.2 390.5 46.5C392 51.8 397.8 54.6 403 52.8C398.2 55.6 391.4 53.7 388.4 48.4C385.5 43.1 387.5 36.2 393 33.6C394.6 32.9 396.4 32.7 398 33V35Z"
                fill="#F6E2B8"
                opacity="0.9"
              />

              {/* Twinkling Night Stars */}
              <circle
                cx="306"
                cy="36"
                r="1.1"
                fill="#F6F2EB"
                className="lofi-twinkle"
              />
              <circle
                cx="332"
                cy="29"
                r="1.4"
                fill="#F2A154"
                className="lofi-twinkle"
                style={{ animationDelay: "0.7s" }}
              />
              <circle
                cx="362"
                cy="44"
                r="1"
                fill="#F6F2EB"
                className="lofi-twinkle"
                style={{ animationDelay: "1.4s" }}
              />
              <circle
                cx="319"
                cy="58"
                r="0.9"
                fill="#F6F2EB"
                className="lofi-twinkle"
                style={{ animationDelay: "2.1s" }}
              />
              <circle
                cx="374"
                cy="68"
                r="1.2"
                fill="#F2A154"
                className="lofi-twinkle"
                style={{ animationDelay: "1.1s" }}
              />
              <circle
                cx="412"
                cy="62"
                r="1"
                fill="#F6F2EB"
                className="lofi-twinkle"
                style={{ animationDelay: "2.6s" }}
              />

              {/* Distant Hills + Acacia Tree Silhouette */}
              <path
                d="M288 118 Q322 98 358 110 T426 106 L426 132 L288 132 Z"
                fill="#11121B"
              />
              {/* Acacia trunk & flat canopy */}
              <path
                d="M326 116 L328 97 M328 103 L320 96 M328 102 L337 95"
                stroke="#0B0C12"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <ellipse cx="328" cy="93" rx="18" ry="4.5" fill="#0B0C12" />
              <ellipse cx="318" cy="95" rx="9" ry="3" fill="#0B0C12" />

              {/* Window Pane Dividers */}
              <line
                x1="357"
                y1="18"
                x2="357"
                y2="132"
                stroke="#1A1C26"
                strokeWidth="2.5"
              />
              <line
                x1="288"
                y1="78"
                x2="426"
                y2="78"
                stroke="#1A1C26"
                strokeWidth="2.5"
              />
            </g>
            {/* Subtle warm amber rim reflection on left window edge */}
            <line
              x1="286"
              y1="22"
              x2="286"
              y2="130"
              stroke="#F2A154"
              strokeOpacity="0.22"
              strokeWidth="1.2"
            />
          </g>

          {/* WALL SHELF (Upper Left — Minimal Study Books) */}
          <g opacity="0.72">
            <rect x="44" y="54" width="66" height="3.5" rx="1.5" fill="#232531" />
            <rect x="52" y="34" width="8" height="20" rx="1" fill="#322327" />
            <rect x="61" y="38" width="7" height="16" rx="1" fill="#7D241E" />
            <rect x="69" y="32" width="9" height="22" rx="1" fill="#252836" />
            <rect
              x="81"
              y="36"
              width="7"
              height="18"
              rx="1"
              fill="#B3753F"
              transform="rotate(-9 81 54)"
            />
          </g>

          {/* WARM VOLUMETRIC DESK LAMP CONE */}
          <polygon
            points="121,88 148,79 332,216 94,216"
            fill="url(#lofiLampBeam)"
            className="lofi-lamp-breathe"
          />

          {/* DESK LAMP HARDWARE (Left) */}
          <g>
            {/* Base */}
            <path
              d="M52 208 C52 201 92 201 92 208 L95 212 L49 212 Z"
              fill="#1E202B"
              stroke="#343849"
              strokeWidth="1"
            />
            {/* Gooseneck Arm */}
            <path
              d="M72 203 C68 158 76 106 116 82 C122 78 128 78 134 81"
              stroke="#2C2F3D"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <path
              d="M72 203 C68 158 76 106 116 82"
              stroke="#F2A154"
              strokeOpacity="0.25"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Domed Shade */}
            <path
              d="M112 87 C115 70 138 66 149 78 L119 93 Z"
              fill="#232531"
              stroke="#3C3F50"
              strokeWidth="1.2"
            />
            {/* Glowing Bulb Rim */}
            <ellipse
              cx="134"
              cy="86"
              rx="15"
              ry="4.2"
              transform="rotate(-24 134 86)"
              fill="#F2A154"
              opacity="0.92"
            />
            <circle cx="134" cy="86" r="4.5" fill="#FFF2D6" />
          </g>

          {/* SEATED YOUNG ADULT CHARACTER (Breathing Gently & Focused on Scripture) */}
          <g className="lofi-breathe">
            {/* Soft back shadow behind torso */}
            <ellipse
              cx="215"
              cy="176"
              rx="52"
              ry="38"
              fill="#090A0F"
              opacity="0.5"
            />

            {/* Torso / Cross Crimson Hoodie */}
            <path
              d="M158 206 C158 158 176 132 212 132 C248 132 268 156 270 206 Z"
              fill="url(#lofiHoodie)"
            />
            {/* Warm Amber Rim Highlight on Left Shoulder */}
            <path
              d="M161 200 C163 160 179 138 206 134"
              stroke="#F2A154"
              strokeOpacity="0.55"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Hoodie Collar Fold */}
            <path
              d="M190 133 C201 144 224 144 235 133 C230 126 196 126 190 133 Z"
              fill="#5D1614"
            />
            {/* Hoodie Drawstrings */}
            <path
              d="M204 142 Q202 158 205 168 M218 142 Q220 156 218 166"
              stroke="#F2A154"
              strokeOpacity="0.55"
              strokeWidth="1.4"
              strokeLinecap="round"
            />

            {/* Neck */}
            <path
              d="M204 119 L221 119 L223 135 C216 139 208 139 202 135 Z"
              fill="#6C3E28"
            />

            {/* Head Tilted Downward Toward Open Bible */}
            <g transform="rotate(8 214 102)">
              {/* Hair Crown (Natural Short Coils / Locs Silhouette) */}
              <path
                d="M188 99 C185 78 199 66 217 67 C235 68 245 81 241 101 C238 92 232 85 222 83 C206 81 196 89 188 99 Z"
                fill="#14141B"
              />
              {/* Subtle warm rim on top of hair */}
              <path
                d="M192 84 C198 73 209 68 221 69"
                stroke="#F2A154"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* Face Profile */}
              <path
                d="M193 96 C193 83 205 76 219 78 C231 80 237 91 235 104 C233 116 223 123 211 122 C200 121 193 110 193 96 Z"
                fill="#834D32"
              />
              {/* Warm Lamp Cheek Highlight */}
              <path
                d="M196 97 C196 108 202 117 211 119 C204 114 201 106 201 97 Z"
                fill="#D48B54"
                opacity="0.5"
              />
              {/* Downcast Peaceful Reading Eyes */}
              <path
                d="M203 102 Q207 105 211 102"
                stroke="#22130D"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M217 103 Q221 106 225 103"
                stroke="#22130D"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {/* Gentle Content Smile */}
              <path
                d="M209 113 Q214 115.5 219 113"
                stroke="#3A1E13"
                strokeWidth="1.4"
                strokeLinecap="round"
              />

              {/* Over-Ear Study Headphones */}
              <path
                d="M193 86 C195 66 232 64 238 86"
                stroke="#252834"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <rect
                x="229"
                y="88"
                width="10"
                height="18"
                rx="4.5"
                fill="#1D202B"
                stroke="#F2A154"
                strokeOpacity="0.6"
                strokeWidth="1.2"
              />
              <rect
                x="187"
                y="89"
                width="7"
                height="15"
                rx="3.5"
                fill="#1D202B"
                stroke="#F2A154"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            </g>

            {/* Left Arm Resting Calmly Beside the Left Bible Page */}
            <path
              d="M168 158 C154 176 156 196 184 202 L192 195 C173 190 171 178 180 165 Z"
              fill="#6C1915"
            />
            <ellipse cx="187" cy="199" rx="8" ry="5" fill="#834D32" />

            {/* Right Arm & Hand — Gently Lifts & Sweeps Every 5 Seconds to Flip the Page */}
            <g className="lofi-turn-hand">
              <path
                d="M258 156 C276 172 288 188 274 200 L264 195 C272 186 266 175 251 164 Z"
                fill="#5A1512"
              />
              <ellipse cx="270" cy="197" rx="8.5" ry="5" fill="#834D32" />
            </g>
          </g>

          {/* STUDY DESK SURFACE */}
          <rect
            x="24"
            y="204"
            width="412"
            height="46"
            rx="3"
            fill="url(#lofiDesk)"
          />
          <line
            x1="30"
            y1="204.5"
            x2="430"
            y2="204.5"
            stroke="#F2A154"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />

          {/* OPEN LEATHER BIBLE IN GOLDEN LAMP POOL */}
          <g>
            {/* Warm pool glow on desk under Bible */}
            <ellipse
              cx="242"
              cy="204"
              rx="82"
              ry="14"
              fill="url(#lofiBookGlow)"
            />

            {/* Leather Cover Base */}
            <path
              d="M172 204 L242 208 L312 204 L309 209 L242 213 L175 209 Z"
              fill="#4B1311"
            />

            {/* Left Page Stack */}
            <path
              d="M178 202 C198 193 224 194 242 204 L242 209 C222 200 198 199 178 205 Z"
              fill="#DDD2BF"
            />
            <path
              d="M180 198 C200 188 225 190 242 201 L242 204 C224 195 199 193 180 202 Z"
              fill="#F3ECE0"
            />

            {/* Right Page Stack */}
            <path
              d="M306 202 C286 193 260 194 242 204 L242 209 C262 200 286 199 306 205 Z"
              fill="#D5C8B3"
            />
            <path
              d="M304 198 C284 188 259 190 242 201 L242 204 C260 195 285 193 304 202 Z"
              fill="#F6F2EB"
            />

            {/* Subtle Scripture Text Lines on Open Spread */}
            <g stroke="#B8AA95" strokeWidth="0.9" opacity="0.65">
              <line x1="192" y1="195" x2="230" y2="197" />
              <line x1="190" y1="198" x2="228" y2="200" />
              <line x1="254" y1="197" x2="292" y2="195" />
              <line x1="256" y1="200" x2="294" y2="198" />
            </g>

            {/* ANIMATED FLIPPING PAGE — Turns smoothly from right to left every 5s */}
            <g className="lofi-page-flip">
              <path
                d="M242 201 C258 186 284 183 303 195 L301 199 C282 189 258 191 242 204 Z"
                fill="#FFF8EC"
                stroke="#F2A154"
                strokeOpacity="0.45"
                strokeWidth="0.8"
              />
            </g>

            {/* Cross Crimson Bible Bookmark Ribbon Draping Over Desk Edge */}
            <path
              d="M242 205 L240 232 L244 228 L248 233 L245 205 Z"
              fill="#B8281E"
            />
          </g>

          {/* STEAMING CRIMSON TEA / COFFEE MUG (Right of Desk) */}
          <g>
            {/* Rising Steam Wisps */}
            <path
              d="M350 176 Q346 168 351 160 T350 146"
              stroke="#F6F2EB"
              strokeOpacity="0.45"
              strokeWidth="1.4"
              strokeLinecap="round"
              className="lofi-steam"
            />
            <path
              d="M358 175 Q362 166 357 158 T359 144"
              stroke="#F2A154"
              strokeOpacity="0.4"
              strokeWidth="1.2"
              strokeLinecap="round"
              className="lofi-steam"
              style={{ animationDelay: "1.4s" }}
            />
            {/* Mug Handle */}
            <path
              d="M367 185 C375 185 375 198 367 198"
              stroke="#981F17"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Mug Body */}
            <rect
              x="342"
              y="180"
              width="25"
              height="24"
              rx="3.5"
              fill="#B8281E"
            />
            {/* Warm rim highlight */}
            <ellipse cx="354.5" cy="181.5" rx="12" ry="2.6" fill="#F2A154" opacity="0.45" />
            <ellipse cx="354.5" cy="181.5" rx="9.5" ry="1.8" fill="#2A1A17" />
          </g>

          {/* FLOATING WARM DUST MOTES IN LAMP BEAM */}
          <circle
            cx="154"
            cy="126"
            r="1.3"
            fill="#F2A154"
            className="lofi-dust"
          />
          <circle
            cx="178"
            cy="152"
            r="1"
            fill="#FFF2D6"
            className="lofi-dust"
            style={{ animationDelay: "1.6s" }}
          />
          <circle
            cx="266"
            cy="132"
            r="1.2"
            fill="#F2A154"
            className="lofi-dust"
            style={{ animationDelay: "2.8s" }}
          />
          <circle
            cx="236"
            cy="168"
            r="0.9"
            fill="#F2A154"
            className="lofi-dust"
            style={{ animationDelay: "0.8s" }}
          />
        </svg>
      </div>

      {showMusicControl && (
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-pressed={playing}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.11em] transition ${
              playing
                ? "border-[#F2A154]/60 bg-[#F2A154]/15 text-[#F2A154] shadow-[0_0_20px_rgba(242,161,84,0.22)]"
                : "border-white/20 bg-white/[0.06] text-white/80 hover:border-[#F2A154]/55 hover:text-white"
            }`}
          >
            <Headphones className="h-3.5 w-3.5 text-[#F2A154]" />
            {playing ? (
              <>
                <span className="max-w-[160px] truncate">
                  {currentStation.title}
                </span>
                <span className="inline-flex h-2.5 items-end gap-0.5">
                  <span className="animate-audio-wave h-full w-[2px] bg-[#F2A154]" />
                  <span
                    className="animate-audio-wave h-full w-[2px] bg-[#F2A154]"
                    style={{ animationDelay: "0.22s" }}
                  />
                  <span
                    className="animate-audio-wave h-full w-[2px] bg-[#F2A154]"
                    style={{ animationDelay: "0.45s" }}
                  />
                </span>
              </>
            ) : (
              <span>Play Christian Lo-Fi</span>
            )}
          </button>

          {playing && (
            <>
              <button
                type="button"
                onClick={nextStation}
                title="Next Christian Lo-Fi song mix"
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-white/75 transition hover:border-[#F2A154]/50 hover:text-[#F2A154]"
              >
                <SkipForward className="h-3 w-3" />
                <span>Next</span>
              </button>
              <button
                type="button"
                onClick={stop}
                title="Stop music"
                aria-label="Stop Christian Lo-Fi"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/70 transition hover:border-[#B8281E] hover:bg-[#B8281E] hover:text-white"
              >
                <Square className="h-2.5 w-2.5 fill-current" />
              </button>
            </>
          )}
        </div>
      )}

      {caption && (
        <p className="mt-1 text-center text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#F2A154]/70">
          {caption}
        </p>
      )}
    </div>
  );
}
