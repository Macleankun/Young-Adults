export interface CommunityPoll {
  id: string;
  sessionTag: string;
  sessionHref: string;
  question: string;
  options: string[];
}

export const COMMUNITY_POLLS: CommunityPoll[] = [
  {
    id: "love-at-first-sight",
    sessionTag: "Sex & Romance Debate",
    sessionHref: "/studies/sex-and-romance",
    question: "Is it really possible to fall in love at first sight?",
    options: [
      "Yes — it can start as a real spark you nurture",
      "No — that's just infatuation until you know their character",
      "Attraction at first sight, yes — real love takes time",
    ],
  },
  {
    id: "true-story-gossip",
    sessionTag: "Gossip & Profanity Circle",
    sessionHref: "/studies/gossip-and-profanity",
    question:
      "Even when a story is 100% true, is sharing someone's private business still gossip?",
    options: [
      "Yes — sharing private matters without consent is gossip",
      "Only if your motive is to judge, mock, or expose them",
      "Not if you are genuinely seeking wise counsel to help",
    ],
  },
  {
    id: "open-with-elders",
    sessionTag: "Courtship & Masks We Wear",
    sessionHref: "/studies/masks-we-wear",
    question:
      "How free do you feel talking honestly with parents or church mentors about dating and mental health?",
    options: [
      "Very open — we can talk about anything",
      "Somewhat — only on safe or surface topics",
      "Not really — it still feels awkward or judged",
    ],
  },
  {
    id: "hidden-peace-thief",
    sessionTag: "Drugs & Hidden Habits",
    sessionHref: "/studies/drugs-substance-abuse",
    question: "Which everyday habit quietly steals your peace the most right now?",
    options: [
      "Endless scrolling (TikTok, Reels & late-night phone use)",
      "Overthinking and comparing my timeline to others",
      "Running on exhaustion and skipping quiet time with God",
    ],
  },
];

export function getPollById(id: string): CommunityPoll | undefined {
  return COMMUNITY_POLLS.find((p) => p.id === id);
}
