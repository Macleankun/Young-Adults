import fs from "node:fs";
import path from "node:path";
import type { PosterItem } from "@/data/posters";
import { LEADERS } from "@/data/team";

export interface ResolvedAssets {
  logo: string | null;
  posters: Record<PosterItem["id"], string | null>;
  leaders: Record<string, string | null>;
}

const LOGO_CANDIDATES = [
  "logo.png",
  "logo.webp",
  "logo.svg",
  "IMG_3805.PNG",
  "IMG_3805.png",
  "132189.png",
  "132189.PNG",
  "ay-logo.png",
];

const POSTER_CANDIDATES: Record<PosterItem["id"], string[]> = {
  "dinner-invite": [
    "dinner-invite.jpg",
    "dinner-invite.jpeg",
    "dinner-invite.png",
    "dinner-invite.webp",
    "129094.jpg",
    "129094.JPG",
    "129094.jpeg",
    "129094.png",
    "poster.jpg",
    "dinner.jpg",
  ],
  "pastor-mfune": [
    "pastor-mfune.jpg",
    "pastor-mfune.jpeg",
    "pastor-mfune.png",
    "pastor-mfune.webp",
    "132281.jpg",
    "132281_2.jpg",
    "132281.JPG",
    "132281_2.JPG",
    "mfune.jpg",
  ],
  "samuel-chiwanda": [
    "samuel-chiwanda.jpg",
    "samuel-chiwanda.jpeg",
    "samuel-chiwanda.png",
    "samuel-chiwanda.webp",
    "132276.jpg",
    "132276_2.jpg",
    "132276.JPG",
    "132276_2.JPG",
    "chiwanda.jpg",
  ],
};

function findFirstExistingAsset(candidates: string[]): string | null {
  const publicDir = path.join(process.cwd(), "public");
  const imagesDir = path.join(publicDir, "images");

  for (const file of candidates) {
    if (fs.existsSync(path.join(imagesDir, file))) {
      return `/images/${file}`;
    }
  }
  for (const file of candidates) {
    if (fs.existsSync(path.join(publicDir, file))) {
      return `/${file}`;
    }
  }
  return null;
}

export function getResolvedAssets(): ResolvedAssets {
  const leaders: Record<string, string | null> = {};
  for (const leader of LEADERS) {
    leaders[leader.slug] = findFirstExistingAsset([
      `${leader.slug}.jpg`,
      `${leader.slug}.jpeg`,
      `${leader.slug}.png`,
      `${leader.slug}.webp`,
    ]);
  }

  return {
    logo: findFirstExistingAsset(LOGO_CANDIDATES),
    posters: {
      "dinner-invite": findFirstExistingAsset(POSTER_CANDIDATES["dinner-invite"]),
      "pastor-mfune": findFirstExistingAsset(POSTER_CANDIDATES["pastor-mfune"]),
      "samuel-chiwanda": findFirstExistingAsset(POSTER_CANDIDATES["samuel-chiwanda"]),
    },
    leaders,
  };
}
