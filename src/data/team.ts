export interface BeliefItem {
  title: string;
  desc: string;
  icon: "bookMarked" | "sparkles" | "users";
  verse: string;
}

export const BELIEFS: BeliefItem[] = [
  {
    title: "The Holy Scriptures",
    desc: "We accept the Bible as the inspired word of God, the infallible revelation of His will, and the standard of character.",
    icon: "bookMarked",
    verse: "2 Timothy 3:16–17",
  },
  {
    title: "Grace & Salvation",
    desc: "Salvation is a free gift of God through Christ, received by faith, transforming our lives for His service.",
    icon: "sparkles",
    verse: "Ephesians 2:8–9",
  },
  {
    title: "Christian Fellowship",
    desc: "We believe in fostering a warm, inclusive, and supportive community where young adults grow together in love.",
    icon: "users",
    verse: "Hebrews 10:24–25",
  },
];

export interface LeaderItem {
  slug: string;
  name: string;
  initials: string;
  role: string;
  statusNote?: string;
  phone?: string;
  tel?: string;
  bio: string;
  accent: "amber" | "emerald" | "blue" | "purple";
}

export const LEADERS: LeaderItem[] = [
  {
    slug: "emma-nayeja",
    name: "Emma Nayeja",
    initials: "EN",
    role: "Young Adults Leader (2027 Term)",
    statusNote: "Deputy position currently open (TBA)",
    bio: "Emma steps in as the new Young Adults Leader starting next year, bringing vibrant energy and thoughtful guidance so every voice is heard and valued in our community.",
    accent: "amber",
  },
  {
    slug: "tiya-numero",
    name: "Tiya Numero",
    initials: "TN",
    role: "Senior Youth Leader",
    bio: "With a passion for mentorship, Tiya helps guide our youth programs and fosters a welcoming environment for both new and returning members.",
    accent: "emerald",
  },
  {
    slug: "maclean-banda",
    name: "Maclean Banda",
    initials: "MB",
    role: "Member · Bible Studies & Communications",
    phone: "+265 998 538 892",
    tel: "+265998538892",
    bio: "Maclean started the youth Bible studies initiative and actively serves as a dedicated member, helping coordinate studies, communications, and fellowship.",
    accent: "blue",
  },
  {
    slug: "thokozani-mwenyekonde",
    name: "Thokozani Mwenyekonde",
    initials: "TM",
    role: "Member",
    bio: "Thokozani is an active member dedicated to supporting youth activities, encouraging spiritual growth, and fostering vibrant fellowship within the ministry.",
    accent: "purple",
  },
];

export interface MinistryUpdate {
  id: string;
  badge: string;
  tone: "amber" | "emerald" | "blue";
  date: string;
  title: string;
  summary: string;
  ctaLabel: string;
  href: string;
}

export const HOME_UPDATES: MinistryUpdate[] = [
  {
    id: "upd-dinner-guest",
    badge: "Special Guests Announced",
    tone: "amber",
    date: "Dec 19, 2026",
    title: "Pastor Dingani Mfune & Samuel Chiwanda Join Year-End Dinner",
    summary:
      'Lilongwe Central Church Senior Youth presents "Celebrating Treasured Moments" with Guest Speech by Pastor Dingani Mfune and Purpose Talk by Samuel Chiwanda at Edge Water Court, Area 47 (6:00 PM – 11:00 PM, Black Tie, K40,000).',
    ctaLabel: "Explore Year-End Dinner",
    href: "/dinner",
  },
  {
    id: "upd-leadership",
    badge: "Ministry Leadership",
    tone: "emerald",
    date: "2027 Term",
    title: "Emma Nayeja Appointed Incoming Young Adults Leader",
    summary:
      "Emma Nayeja will lead our Young Adults ministry starting next year. The Deputy Leader position is currently open and will be announced soon.",
    ctaLabel: "Meet Our Team",
    href: "/about",
  },
  {
    id: "upd-community",
    badge: "RSVP & Payments Open",
    tone: "blue",
    date: "K40,000",
    title: "Official Registration Form & Payment Details Live",
    summary:
      "Don’t come alone — bring your people! Register via the official Google Form and send Dinner RSVPs & payments to Gift Tchukambiri (Bank: 1009606536 · Airtel Money: 0984347819).",
    ctaLabel: "View Registration & Payments",
    href: "/dinner#payments",
  },
];
