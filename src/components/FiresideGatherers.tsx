"use client";

import { useEffect, useMemo, useState } from "react";

export interface FiresidePerson {
  id: string;
  label: string;
  prayerId?: string;
}

interface SeatSpot {
  x: number;
  y: number;
  walkDx: number;
  walkDy: number;
  facing: "right" | "left";
  scale: number;
  blinkDur: string;
  blinkDelay: string;
}

// Organic ring of 12 seats all around the central fire (center at 190, 190 in 380x380 viewBox)
const FIRESIDE_SEATS: SeatSpot[] = [
  // Lower-left & lower-right foreground seats
  { x: 96, y: 274, walkDx: -92, walkDy: 74, facing: "right", scale: 1.04, blinkDur: "4.2s", blinkDelay: "0.4s" },
  { x: 284, y: 274, walkDx: 92, walkDy: 74, facing: "left", scale: 1.04, blinkDur: "4.7s", blinkDelay: "1.6s" },
  // Mid-left & mid-right seats
  { x: 58, y: 196, walkDx: -105, walkDy: 12, facing: "right", scale: 0.98, blinkDur: "3.9s", blinkDelay: "2.3s" },
  { x: 322, y: 196, walkDx: 105, walkDy: 12, facing: "left", scale: 0.98, blinkDur: "5.1s", blinkDelay: "0.9s" },
  // Upper-left & upper-right seats (slightly further back)
  { x: 92, y: 108, walkDx: -88, walkDy: -78, facing: "right", scale: 0.9, blinkDur: "4.5s", blinkDelay: "3.1s" },
  { x: 288, y: 108, walkDx: 88, walkDy: -78, facing: "left", scale: 0.9, blinkDur: "4.1s", blinkDelay: "1.2s" },
  // Bottom-center flanks
  { x: 152, y: 312, walkDx: -42, walkDy: 84, facing: "right", scale: 1.06, blinkDur: "4.9s", blinkDelay: "2.8s" },
  { x: 228, y: 312, walkDx: 42, walkDy: 84, facing: "left", scale: 1.06, blinkDur: "3.8s", blinkDelay: "0.2s" },
  // Top-center flanks
  { x: 154, y: 68, walkDx: -44, walkDy: -80, facing: "right", scale: 0.86, blinkDur: "5.3s", blinkDelay: "1.9s" },
  { x: 226, y: 68, walkDx: 44, walkDy: -80, facing: "left", scale: 0.86, blinkDur: "4.4s", blinkDelay: "3.4s" },
  // Outer cozy flanks
  { x: 64, y: 148, walkDx: -98, walkDy: -38, facing: "right", scale: 0.92, blinkDur: "4.6s", blinkDelay: "0.7s" },
  { x: 316, y: 148, walkDx: 98, walkDy: -38, facing: "left", scale: 0.92, blinkDur: "4.0s", blinkDelay: "2.5s" },
];

interface FiresideGatherersProps {
  people: FiresidePerson[];
  /** IDs currently walking in -> sitting down -> blinking */
  arrivingIds: string[];
  /** Stagger delay map (ms) for graceful entrance when opening the Prayer tab */
  arrivalDelays?: Record<string, number>;
  /** Currently selected/highlighted prayer ID */
  highlightedPrayerId?: string | null;
  onArrivalComplete?: (id: string) => void;
  onSelectPerson?: (person: FiresidePerson) => void;
}

function hashSeed(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function FiresideGatherers({
  people,
  arrivingIds,
  arrivalDelays = {},
  highlightedPrayerId = null,
  onArrivalComplete,
  onSelectPerson,
}: FiresideGatherersProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [justSatIds, setJustSatIds] = useState<string[]>([]);

  // Transition each walking person to seated + soft sit-down settle after (delay + 2.2s)
  useEffect(() => {
    if (arrivingIds.length === 0) return;
    const timers: number[] = [];

    for (const id of arrivingIds) {
      const delayMs = arrivalDelays[id] ?? 0;
      const walkDoneTimer = window.setTimeout(() => {
        setJustSatIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
        onArrivalComplete?.(id);

        const settleDoneTimer = window.setTimeout(() => {
          setJustSatIds((prev) => prev.filter((item) => item !== id));
        }, 750);
        timers.push(settleDoneTimer);
      }, delayMs + 2200);

      timers.push(walkDoneTimer);
    }

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [arrivingIds, arrivalDelays, onArrivalComplete]);

  // Deterministic organic seat placement (spreading people naturally around the fire)
  const seatedPeople = useMemo(() => {
    const visible = people.slice(0, FIRESIDE_SEATS.length);
    const usedSeats = new Set<number>();

    return visible.map((person, idx) => {
      let seatIdx = (hashSeed(person.id) + idx) % FIRESIDE_SEATS.length;
      while (usedSeats.has(seatIdx)) {
        seatIdx = (seatIdx + 1) % FIRESIDE_SEATS.length;
      }
      usedSeats.add(seatIdx);
      return {
        ...person,
        seat: FIRESIDE_SEATS[seatIdx],
      };
    });
  }, [people]);

  if (seatedPeople.length === 0) return null;

  return (
    <svg
      viewBox="0 0 380 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      aria-label={`${seatedPeople.length} ${
        seatedPeople.length === 1 ? "person" : "people"
      } gathered around the prayer fire`}
    >
      <defs>
        <filter id="firesideRimGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {seatedPeople.map((person) => {
        const { id, label, seat, prayerId } = person;
        const isWalking = arrivingIds.includes(id);
        const isSettling = justSatIds.includes(id);
        const flipX = seat.facing === "left" ? -1 : 1;
        const isHovered =
          hoveredId === id || (Boolean(prayerId) && highlightedPrayerId === prayerId);
        const walkDelayMs = arrivalDelays[id] ?? 0;

        return (
          <g
            key={id}
            transform={`translate(${seat.x}, ${seat.y})`}
            className="pointer-events-auto cursor-pointer"
            role={prayerId ? "button" : undefined}
            tabIndex={prayerId ? 0 : undefined}
            aria-label={prayerId ? `Jump to prayer from ${label}` : label}
            onMouseEnter={() => setHoveredId(id)}
            onMouseLeave={() => setHoveredId((prev) => (prev === id ? null : prev))}
            onClick={() => onSelectPerson?.(person)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectPerson?.(person);
              }
            }}
          >
            {/* Invisible wider hit target for hover & click */}
            <circle cx="0" cy="-6" r="24" fill="transparent" />

            {isWalking ? (
              /* PHASE 1: Outlined Person Walking Toward the Fire */
              <g
                className="fireside-walk-path"
                style={
                  {
                    "--walk-dx": `${seat.walkDx}px`,
                    "--walk-dy": `${seat.walkDy}px`,
                    "--walk-delay": `${walkDelayMs}ms`,
                  } as React.CSSProperties
                }
              >
                <g transform={`scale(${seat.scale * flipX}, ${seat.scale})`}>
                  <g className="fireside-walk-bob" filter="url(#firesideRimGlow)">
                    {/* Head outline */}
                    <circle
                      cx="0"
                      cy="-23"
                      r="6.2"
                      fill="#0B0B0F"
                      stroke="#F2A154"
                      strokeWidth="1.75"
                    />
                    {/* Torso outline */}
                    <path
                      d="M-3 -16 C-6 -10 -6 -2 -3 4 L4 4 C6 -2 6 -10 2 -16 Z"
                      fill="#0B0B0F"
                      stroke="#F2A154"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    {/* Swinging walking arms */}
                    <path
                      d="M-2 -13 L-9 -4"
                      stroke="#F2A154"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      className="fireside-leg-b"
                    />
                    <path
                      d="M2 -13 L9 -4"
                      stroke="#F2A154"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      className="fireside-leg-a"
                    />
                    {/* Striding walking legs */}
                    <path
                      d="M-1 4 L-7 17"
                      stroke="#F2A154"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      className="fireside-leg-a"
                    />
                    <path
                      d="M2 4 L8 17"
                      stroke="#F2A154"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      className="fireside-leg-b"
                    />
                  </g>
                </g>
              </g>
            ) : (
              /* PHASE 2 & 3: Seated Outlined Person Facing the Fire & Blinking Naturally */
              <g className={isSettling ? "fireside-sit-settle" : ""}>
                <g transform={`scale(${seat.scale * flipX}, ${seat.scale})`}>
                  {/* Soft warm ground glow under seated person */}
                  <ellipse
                    cx="2"
                    cy="11"
                    rx="15"
                    ry="4.2"
                    fill="#F2A154"
                    opacity={isHovered ? 0.42 : 0.16}
                  />

                  <g filter="url(#firesideRimGlow)">
                    {/* Seated Torso + Bent Knees Outline (Calm Fireside Posture) */}
                    <path
                      d="M-9 10 C-11 2 -9 -8 -3 -12 C1 -14 5 -11 6 -5 L13 0 C16 2 16 7 13 10 L-9 10 Z"
                      fill="#0B0B0F"
                      stroke={isHovered ? "#FFE2B8" : "#F2A154"}
                      strokeWidth={isHovered ? "2.1" : "1.65"}
                      strokeLinejoin="round"
                    />
                    {/* Arm resting warmly on knee toward the flame */}
                    <path
                      d="M0 -8 C4 -4 8 -2 12 0"
                      stroke={isHovered ? "#FFE2B8" : "#F2A154"}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />

                    {/* Head Outline */}
                    <circle
                      cx="-1"
                      cy="-19.5"
                      r="6.6"
                      fill="#0B0B0F"
                      stroke={isHovered ? "#FFE2B8" : "#F2A154"}
                      strokeWidth={isHovered ? "2.1" : "1.7"}
                    />

                    {/* Natural Human Blinking Eyes Facing the Fire */}
                    <g
                      className="fireside-eye-blink"
                      style={
                        {
                          "--blink-dur": seat.blinkDur,
                          animationDelay: seat.blinkDelay,
                        } as React.CSSProperties
                      }
                    >
                      <ellipse
                        cx="1.8"
                        cy="-20.2"
                        rx="1.05"
                        ry="1.25"
                        fill="#FFE2B8"
                      />
                      <ellipse
                        cx="4.4"
                        cy="-20.0"
                        rx="0.95"
                        ry="1.18"
                        fill="#FFE2B8"
                      />
                    </g>
                  </g>
                </g>

                {/* Hover / Selected Whisper Label */}
                {isHovered && (
                  <g transform="translate(0, -34)">
                    <rect
                      x="-62"
                      y="-13"
                      width="124"
                      height="18"
                      rx="9"
                      fill="#0A0B0E"
                      fillOpacity="0.94"
                      stroke="#F2A154"
                      strokeOpacity="0.7"
                      strokeWidth="0.9"
                    />
                    <text
                      x="0"
                      y="-1"
                      textAnchor="middle"
                      fill="#FFE2B8"
                      fontSize="8.2"
                      fontWeight="700"
                      letterSpacing="0.06em"
                    >
                      {prayerId
                        ? `${label.slice(0, 14)} · Tap`
                        : label.slice(0, 18)}
                    </text>
                  </g>
                )}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
