"use client";

import { useId } from "react";

interface AyEmblemProps {
  logoSrc: string | null;
  className?: string;
}

export function AyEmblem({ logoSrc, className = "h-full w-full" }: AyEmblemProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");

  if (logoSrc) {
    return (
      <img
        src={logoSrc}
        alt="Young Adults Ministry Emblem"
        className={`${className} object-contain`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 220 215"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Adventist Youth Young Adults Emblem"
      className={className}
    >
      <defs>
        <clipPath id={`ayLeft_${uid}`}>
          <ellipse cx="78" cy="74" rx="68" ry="52" />
          <rect x="0" y="0" width="75" height="150" />
        </clipPath>
        <clipPath id={`ayRight_${uid}`}>
          <ellipse cx="78" cy="74" rx="68" ry="52" />
          <rect x="81" y="0" width="80" height="150" />
        </clipPath>
        <clipPath id={`yaGlobe_${uid}`}>
          <circle cx="144" cy="140" r="56" />
        </clipPath>
        <linearGradient id={`yaSun_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#facc15" />
          <stop offset="55%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#f87171" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#ayLeft_${uid})`}>
        <ellipse cx="78" cy="74" rx="68" ry="52" fill="#0284c7" />
        <g stroke="#000000" strokeWidth="2.6" fill="none">
          <ellipse cx="78" cy="74" rx="48" ry="52" />
          <ellipse cx="78" cy="74" rx="26" ry="52" />
          <line x1="8" y1="54" x2="80" y2="54" />
          <line x1="8" y1="74" x2="80" y2="74" />
          <line x1="8" y1="94" x2="80" y2="94" />
        </g>
        <text
          x="22"
          y="92"
          fill="#000000"
          fontFamily="Impact, Arial Black, sans-serif"
          fontWeight="900"
          fontSize="38"
          letterSpacing="-1"
        >
          AY
        </text>
      </g>
      <g clipPath={`url(#ayRight_${uid})`}>
        <ellipse cx="78" cy="74" rx="68" ry="52" fill="#facc15" />
        <g fill="#000000">
          <path d="M92 54 L109 54 L112 52 L112 58 L109 56 L92 56 Z" />
          <circle cx="115" cy="55" r="3.2" />
          <path d="M118 53 C127 49, 136 51, 143 52 L131 56 L144 57 C137 61, 125 61, 117 58 Z" />
          <path d="M88 73 L105 73 L108 71 L108 77 L105 75 L88 75 Z" />
          <circle cx="111" cy="74" r="3.2" />
          <path d="M114 72 C123 68, 134 70, 143 71 L129 75 L144 76 C136 80, 122 80, 113 77 Z" />
          <path d="M84 92 L101 92 L104 90 L104 96 L101 94 L84 94 Z" />
          <circle cx="107" cy="93" r="3.2" />
          <path d="M110 91 C119 87, 130 89, 139 90 L125 94 L138 95 C130 99, 118 99, 109 96 Z" />
        </g>
      </g>
      <rect x="75" y="21" width="6" height="106" fill="#000000" />
      <rect x="54" y="42" width="48" height="6" fill="#000000" />
      <g clipPath={`url(#yaGlobe_${uid})`}>
        <circle cx="144" cy="140" r="56" fill={`url(#yaSun_${uid})`} />
        <path
          d="M86 116 Q142 98 202 122"
          stroke="#991b1b"
          strokeWidth="5.5"
          fill="none"
        />
        <path
          d="M150 82 Q182 135 170 198"
          stroke="#991b1b"
          strokeWidth="7.5"
          fill="none"
        />
        <path
          d="M85 135 Q142 114 202 140"
          stroke="#000000"
          strokeWidth="4.5"
          fill="none"
        />
        <path
          d="M142 104 Q172 132 162 184"
          stroke="#000000"
          strokeWidth="5"
          fill="none"
        />
        <path
          d="M172 108 Q192 145 176 188"
          stroke="#000000"
          strokeWidth="4.5"
          fill="none"
        />
      </g>
      <g>
        <path
          d="M112 178 L152 152 L166 184 L126 196 Z"
          fill="#ffffff"
          stroke="#000000"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M122 185 L162 154 L173 186 L133 200 Z"
          fill="#ffffff"
          stroke="#000000"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M128 190 L166 156 L176 188 L138 202 Z" fill="#000000" />
        <path
          d="M138 202 Q158 196 175 186 L204 195 Q182 203 166 210 Z"
          fill="#ffffff"
          stroke="#000000"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
