export type EgwCategory =
  | "conflict"
  | "youth-family"
  | "devotional"
  | "health-edu"
  | "prophecy";

export interface EgwBookMeta {
  id: string;
  title: string;
  abbr: string;
  year: string;
  category: EgwCategory;
  categoryLabel: string;
  spineColor: string;
  hasLocalReader: boolean;
  fromUserDrive?: boolean;
  chaptersCount: number;
  pagesCount: number;
  pdfPath: string;
  dataPath: string;
  egwEstateUrl: string;
  description: string;
  tags: string[];
}

export interface EgwBookChapter {
  id: string;
  number: number;
  title: string;
  startPage: number;
  paragraphs: string[];
}

export interface EgwBookData {
  id: string;
  title: string;
  year: string;
  pageCount: number;
  chapters: EgwBookChapter[];
}

export const EGW_CATEGORIES: { id: "all" | EgwCategory; label: string }[] = [
  { id: "all", label: "All Books (18)" },
  { id: "conflict", label: "Conflict of the Ages" },
  { id: "youth-family", label: "Youth & Family" },
  { id: "devotional", label: "Devotional & Prayer" },
  { id: "health-edu", label: "Health, Mind & Education" },
  { id: "prophecy", label: "Prophecy & Last Days" },
];

export const EGW_BOOKS: EgwBookMeta[] = [
  {
    id: "steps-to-christ",
    title: "Steps to Christ",
    abbr: "SC",
    year: "1892",
    category: "devotional",
    categoryLabel: "Devotional & Prayer",
    spineColor: "bg-copper",
    hasLocalReader: true,
    fromUserDrive: true,
    chaptersCount: 14,
    pagesCount: 85,
    pdfPath: "/books/pdfs/steps-to-christ.pdf",
    dataPath: "/books/data/steps-to-christ.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/108/info",
    description:
      "A clear, heartfelt guide to discovering God's love, repentance, faith, prayer, and growing daily in a personal walk with Jesus Christ.",
    tags: ["Salvation", "Prayer", "Foundational"],
  },
  {
    id: "desire-of-ages",
    title: "The Desire of Ages",
    abbr: "DA",
    year: "1898",
    category: "conflict",
    categoryLabel: "Conflict of the Ages",
    spineColor: "bg-copper",
    hasLocalReader: true,
    chaptersCount: 88,
    pagesCount: 734,
    pdfPath: "https://media4.egwwritings.org/pdf/en_DA.pdf",
    dataPath: "/books/data/desire-of-ages.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/130/info",
    description:
      "Volume 3 of the Conflict of the Ages series. A deeply devotional portrait of the life, ministry, cross, and resurrection of Jesus.",
    tags: ["Life of Christ", "Gospels"],
  },
  {
    id: "acts-of-the-apostles",
    title: "The Acts of the Apostles",
    abbr: "AA",
    year: "1911",
    category: "conflict",
    categoryLabel: "Conflict of the Ages",
    spineColor: "bg-spruce",
    hasLocalReader: true,
    fromUserDrive: true,
    chaptersCount: 59,
    pagesCount: 409,
    pdfPath: "/books/pdfs/acts-of-the-apostles.pdf",
    dataPath: "/books/data/acts-of-the-apostles.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/127/info",
    description:
      "Volume 4 of the Conflict of the Ages series. Follows the early church from Pentecost through the missionary journeys of Peter, Paul, and John.",
    tags: ["Early Church", "Holy Spirit", "Mission"],
  },
  {
    id: "adventist-home",
    title: "The Adventist Home",
    abbr: "AH",
    year: "1952",
    category: "youth-family",
    categoryLabel: "Youth & Family",
    spineColor: "bg-emerald-700",
    hasLocalReader: true,
    fromUserDrive: true,
    chaptersCount: 19,
    pagesCount: 438,
    pdfPath: "/books/pdfs/adventist-home.pdf",
    dataPath: "/books/data/adventist-home.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/128/info",
    description:
      "Practical, Christ-centered counsel on courtship, choosing a life partner, marriage, home life, and building a joyful Christian family.",
    tags: ["Courtship", "Marriage", "Family"],
  },
  {
    id: "great-controversy",
    title: "The Great Controversy",
    abbr: "GC",
    year: "1911",
    category: "prophecy",
    categoryLabel: "Prophecy & Last Days",
    spineColor: "bg-[#7A2E22]",
    hasLocalReader: true,
    fromUserDrive: true,
    chaptersCount: 45,
    pagesCount: 505,
    pdfPath: "/books/pdfs/great-controversy.pdf",
    dataPath: "/books/data/great-controversy.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/132/info",
    description:
      "Volume 5 of the Conflict of the Ages series. Traces the cosmic struggle between Christ and Satan from Jerusalem's fall to the Earth Made New.",
    tags: ["Prophecy", "Reformation", "Second Coming"],
  },
  {
    id: "messages-to-young-people",
    title: "Messages to Young People",
    abbr: "MYP",
    year: "1930",
    category: "youth-family",
    categoryLabel: "Youth & Family",
    spineColor: "bg-emerald-700",
    hasLocalReader: true,
    chaptersCount: 17,
    pagesCount: 421,
    pdfPath: "https://media4.egwwritings.org/pdf/en_MYP.pdf",
    dataPath: "/books/data/messages-to-young-people.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/76/info",
    description:
      "Dedicated counsels for Christian youth and young adults on purpose, character building, friendships, courtship, health, and leadership.",
    tags: ["Young Adults", "Purpose", "Identity"],
  },
  {
    id: "patriarchs-and-prophets",
    title: "Patriarchs and Prophets",
    abbr: "PP",
    year: "1890",
    category: "conflict",
    categoryLabel: "Conflict of the Ages",
    spineColor: "bg-spruce",
    hasLocalReader: true,
    chaptersCount: 76,
    pagesCount: 707,
    pdfPath: "https://media4.egwwritings.org/pdf/en_PP.pdf",
    dataPath: "/books/data/patriarchs-and-prophets.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/84/info",
    description:
      "Volume 1 of the Conflict of the Ages series. Covers biblical history from Creation and the origin of evil through the reign of King David.",
    tags: ["Old Testament", "Creation", "Law & Grace"],
  },
  {
    id: "prophets-and-kings",
    title: "Prophets and Kings",
    abbr: "PK",
    year: "1917",
    category: "conflict",
    categoryLabel: "Conflict of the Ages",
    spineColor: "bg-[#2C5368]",
    hasLocalReader: true,
    chaptersCount: 69,
    pagesCount: 884,
    pdfPath: "https://media4.egwwritings.org/pdf/en_PK.pdf",
    dataPath: "/books/data/prophets-and-kings.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/88/info",
    description:
      "Volume 2 of the Conflict of the Ages series. Explores Israel from Solomon's temple to Babylon, Daniel's prophecies, and the restoration.",
    tags: ["Daniel", "Prophets", "Faithfulness"],
  },
  {
    id: "mind-character-personality-1",
    title: "Mind, Character, and Personality (Vol. 1)",
    abbr: "1MCP",
    year: "1977",
    category: "health-edu",
    categoryLabel: "Health, Mind & Education",
    spineColor: "bg-[#466070]",
    hasLocalReader: true,
    chaptersCount: 39,
    pagesCount: 305,
    pdfPath: "https://media4.egwwritings.org/pdf/en_1MCP.pdf",
    dataPath: "/books/data/mind-character-personality-1.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/77/info",
    description:
      "Biblical insights on mental health, emotional resilience, thought life, self-worth, and the harmony of mind, body, and spirit.",
    tags: ["Mental Health", "Wellness"],
  },
  {
    id: "mind-character-personality-2",
    title: "Mind, Character, and Personality (Vol. 2)",
    abbr: "2MCP",
    year: "1977",
    category: "health-edu",
    categoryLabel: "Health, Mind & Education",
    spineColor: "bg-[#466070]",
    hasLocalReader: true,
    chaptersCount: 53,
    pagesCount: 372,
    pdfPath: "https://media4.egwwritings.org/pdf/en_2MCP.pdf",
    dataPath: "/books/data/mind-character-personality-2.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/78/info",
    description:
      "Counsels on overcoming anxiety, discouragement, and temptation while cultivating emotional maturity and peace in Christ.",
    tags: ["Mental Health", "Healing"],
  },
  {
    id: "education",
    title: "Education",
    abbr: "Ed",
    year: "1903",
    category: "health-edu",
    categoryLabel: "Health, Mind & Education",
    spineColor: "bg-spruce",
    hasLocalReader: true,
    chaptersCount: 45,
    pagesCount: 240,
    pdfPath: "https://media4.egwwritings.org/pdf/en_Ed.pdf",
    dataPath: "/books/data/education.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/29/info",
    description:
      "Explores true education as the harmonious development of physical, mental, and spiritual powers for joyful service in this life and the next.",
    tags: ["Students", "Character", "Calling"],
  },
  {
    id: "ministry-of-healing",
    title: "The Ministry of Healing",
    abbr: "MH",
    year: "1905",
    category: "health-edu",
    categoryLabel: "Health, Mind & Education",
    spineColor: "bg-emerald-700",
    hasLocalReader: true,
    chaptersCount: 51,
    pagesCount: 367,
    pdfPath: "https://media4.egwwritings.org/pdf/en_MH.pdf",
    dataPath: "/books/data/ministry-of-healing.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/135/info",
    description:
      "Christ's compassionate model of physical, emotional, and spiritual restoration, including timeless principles of holistic living.",
    tags: ["Wholeness", "Health", "Compassion"],
  },
  {
    id: "christs-object-lessons",
    title: "Christ's Object Lessons",
    abbr: "COL",
    year: "1900",
    category: "devotional",
    categoryLabel: "Devotional & Prayer",
    spineColor: "bg-copper",
    hasLocalReader: true,
    chaptersCount: 30,
    pagesCount: 278,
    pdfPath: "https://media4.egwwritings.org/pdf/en_COL.pdf",
    dataPath: "/books/data/christs-object-lessons.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/15/info",
    description:
      "Rich, practical exposition of the parables of Jesus, connecting everyday life with the eternal principles of God's kingdom.",
    tags: ["Parables", "Discipleship"],
  },
  {
    id: "thoughts-mount-blessing",
    title: "Thoughts From the Mount of Blessing",
    abbr: "MB",
    year: "1896",
    category: "devotional",
    categoryLabel: "Devotional & Prayer",
    spineColor: "bg-copper",
    hasLocalReader: true,
    chaptersCount: 53,
    pagesCount: 116,
    pdfPath: "https://media4.egwwritings.org/pdf/en_MB.pdf",
    dataPath: "/books/data/thoughts-mount-blessing.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/150/info",
    description:
      "A heartfelt study of the Beatitudes, the Lord's Prayer, and Jesus' Sermon on the Mount.",
    tags: ["Beatitudes", "Sermon on the Mount"],
  },
  {
    id: "story-of-redemption",
    title: "The Story of Redemption",
    abbr: "SR",
    year: "1947",
    category: "conflict",
    categoryLabel: "Conflict of the Ages",
    spineColor: "bg-[#2C5368]",
    hasLocalReader: true,
    chaptersCount: 68,
    pagesCount: 339,
    pdfPath: "https://media4.egwwritings.org/pdf/en_SR.pdf",
    dataPath: "/books/data/story-of-redemption.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/145/info",
    description:
      "A concise single-volume overview of the plan of salvation from the fall of Lucifer to the restoration of all things.",
    tags: ["Redemption", "Overview"],
  },
  {
    id: "last-day-events",
    title: "Last Day Events",
    abbr: "LDE",
    year: "1992",
    category: "prophecy",
    categoryLabel: "Prophecy & Last Days",
    spineColor: "bg-[#7A2E22]",
    hasLocalReader: true,
    chaptersCount: 21,
    pagesCount: 215,
    pdfPath: "https://media4.egwwritings.org/pdf/en_LDE.pdf",
    dataPath: "/books/data/last-day-events.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/39/info",
    description:
      "A topical compilation of Ellen G. White's writings on earth's final crisis, the sealing of God's people, and the return of Christ.",
    tags: ["End Times", "Hope", "Prophecy"],
  },
  {
    id: "early-writings",
    title: "Early Writings",
    abbr: "EW",
    year: "1882",
    category: "prophecy",
    categoryLabel: "Prophecy & Last Days",
    spineColor: "bg-[#546E7E]",
    hasLocalReader: true,
    chaptersCount: 93,
    pagesCount: 296,
    pdfPath: "https://media4.egwwritings.org/pdf/en_EW.pdf",
    dataPath: "/books/data/early-writings.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/28/info",
    description:
      "Ellen G. White's earliest visions and spiritual experiences during the formative years of the Seventh-day Adventist movement.",
    tags: ["Pioneer Heritage", "Visions"],
  },
  {
    id: "maranatha",
    title: "Maranatha",
    abbr: "Mar",
    year: "1976",
    category: "devotional",
    categoryLabel: "Devotional & Prayer",
    spineColor: "bg-[#7A2E22]",
    hasLocalReader: true,
    chaptersCount: 366,
    pagesCount: 761,
    pdfPath: "https://media4.egwwritings.org/pdf/en_Mar.pdf",
    dataPath: "/books/data/maranatha.json",
    egwEstateUrl: "https://m.egwwritings.org/en/book/74/info",
    description:
      "A 365-day devotional centered on living ready, watchful, and hopeful for the blessed return of Jesus.",
    tags: ["Daily Devotional", "Second Coming"],
  },
];
