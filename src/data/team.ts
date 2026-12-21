export interface BeliefItem {
  title: string;
  desc: string;
  icon: "bookMarked" | "sparkles" | "users";
  verse: string;
}

export const BELIEFS: BeliefItem[] = [
  {
    title: "The Holy Scriptures",
    desc: "We accept the Bible as the inspired word of God, the sure revelation of His will, and the guide for our lives.",
    icon: "bookMarked",
    verse: "2 Timothy 3:16-17",
  },
  {
    title: "Grace & Salvation",
    desc: "Salvation is a free gift of God through Christ, received by faith, changing how we live and serve others.",
    icon: "sparkles",
    verse: "Ephesians 2:8-9",
  },
  {
    title: "Christian Fellowship",
    desc: "We are committed to building a welcoming, supportive church family where young adults grow together in love.",
    icon: "users",
    verse: "Hebrews 10:24-25",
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
    statusNote: "Deputy position open (TBA)",
    bio: "Emma steps in as the new Young Adults Leader starting next year, bringing steady guidance and making sure every voice is heard in our group.",
    accent: "amber",
  },
  {
    slug: "tiya-numero",
    name: "Tiya Numero",
    initials: "TN",
    role: "Senior Youth Leader",
    bio: "With a heart for mentorship, Tiya helps guide our youth programs and keeps our gatherings welcoming for both new and returning members.",
    accent: "emerald",
  },
  {
    slug: "maclean-banda",
    name: "Maclean Banda",
    initials: "MB",
    role: "Bible Studies & Communications",
    phone: "+265 998 538 892",
    tel: "+265998538892",
    bio: "Maclean started the youth Bible studies initiative and serves as an active member, helping coordinate studies, communications, and weekly fellowship.",
    accent: "blue",
  },
  {
    slug: "thokozani-mwenyekonde",
    name: "Thokozani Mwenyekonde",
    initials: "TM",
    role: "Ministry Member",
    bio: "Thokozani supports youth activities, encourages spiritual growth, and helps organize fellowship across the ministry.",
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
    id: "upd-dinner-concluded",
    badge: "Concluded",
    tone: "amber",
    date: "19 Dec 2026",
    title: "2026 End of Year Youth Dinner Has Concluded",
    summary:
      "Thank you to everyone who joined us at Edge Water Court to celebrate a memorable year of fellowship with Pastor Dingani Mfune and Samuel Chiwanda. Our official Thank You poster and memories are coming soon.",
    ctaLabel: "View Dinner Recap",
    href: "/dinner",
  },
  {
    id: "upd-library-live",
    badge: "New Feature",
    tone: "blue",
    date: "Now Live",
    title: "Live Sabbath School & 18-Book Ellen G. White Library",
    summary:
      "Follow this week's Sabbath School study with clickable Bible verses, read 18 Ellen G. White classics with highlights and notes, and share answers on our Community Q&A Board.",
    ctaLabel: "Explore Library",
    href: "/library",
  },
  {
    id: "upd-leadership",
    badge: "Leadership",
    tone: "emerald",
    date: "2027 Term",
    title: "Emma Nayeja Appointed Incoming Young Adults Leader",
    summary:
      "Emma Nayeja will lead our Young Adults ministry starting next year. The Deputy Leader role is currently open and will be announced soon.",
    ctaLabel: "Meet the Team",
    href: "/about",
  },
];
