export type StudyCategory = "relationships" | "wellness" | "faith";

export interface BibleStudy {
  id: string;
  title: string;
  subheading: string;
  topic: string;
  category: StudyCategory;
  ledBy: string;
  date: string;
  isoDate: string;
  time: string;
  location: string;
  verses: string;
  tag?: string;
  iceBreaker: string;
  keyPoints: string[];
  googlePhotosLink: string;
  isPopular: boolean;
}

export const STUDIES: BibleStudy[] = [
  {
    id: "courtship",
    title: "Courtship",
    subheading: "Intentional Relationships & Godly Foundations",
    topic: "Relationships & Courtship",
    category: "relationships",
    ledBy: "Special Guest",
    date: "July 25, 2026",
    isoDate: "2026-07-25",
    time: "2:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses: "Proverbs 4:23, Amos 3:3",
    iceBreaker:
      "What does intentional relationship-building mean in today's generation?",
    keyPoints: [
      "The difference between modern dating and biblical courtship.",
      "Establishing spiritual compatibility and shared values before commitment.",
      "Involving mentors and community in your relationship journey.",
    ],
    googlePhotosLink: "https://photos.app.goo.gl/gboxLuiSjzyMHcgn7",
    isPopular: true,
  },
  {
    id: "drugs-substance-abuse",
    title: "Drugs & Substance Abuse",
    subheading: "Mind, Body, and Spirit Wellness",
    topic: "Health & Wholeness",
    category: "wellness",
    ledBy: "Dr. H. Sigauke, Nyasha Sigauke & Nyokase Madise",
    date: "July 11, 2026",
    isoDate: "2026-07-11",
    time: "2:00 PM – 4:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses: "1 Corinthians 3:16–17, Proverbs 20:1",
    iceBreaker:
      "What are some practical ways youth can support friends dealing with peer pressure?",
    keyPoints: [
      "Understanding the physiological and spiritual impact of substance abuse.",
      "Medical insights on mental clarity, addiction, and recovery.",
      "Building a supportive, Christ-centered community for healing.",
    ],
    googlePhotosLink: "",
    isPopular: false,
  },
  {
    id: "masks-we-wear",
    title: "The Masks We Wear",
    subheading: "Mental Health Awareness & Faith",
    topic: "Mental Health Awareness",
    category: "wellness",
    ledBy: "Thokozile Kadango",
    date: "June 27, 2026",
    isoDate: "2026-06-27",
    time: "12:30 PM – 4:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses: "Psalm 34:18, 2 Corinthians 12:9",
    iceBreaker:
      "Share a moment when you felt you had to pretend everything was okay when it wasn't.",
    keyPoints: [
      "Acknowledging our mental health struggles is not a sign of weak faith.",
      "God's grace is sufficient in our weakness (2 Cor 12:9).",
      "Creating a safe, judgment-free space for vulnerability within the church community.",
    ],
    googlePhotosLink: "https://photos.app.goo.gl/gHizahap4WZ4oxQJ9",
    isPopular: true,
  },
  {
    id: "sex-and-romance",
    title: "Sex and Romance",
    subheading: "Biblical Guidelines & Cultivating Joy",
    topic: "Relationships & Purity",
    category: "relationships",
    ledBy: "Maclean Banda",
    date: "June 6, 2026",
    isoDate: "2026-06-06",
    time: "2:30 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses: "Song of Songs 8:6, 1 Corinthians 6:18–20",
    iceBreaker:
      "What is one healthy boundary you believe is essential in modern dating?",
    keyPoints: [
      "Understanding God’s original design and purpose for romance.",
      "Cultivating joy, patience, and commitment before marriage.",
      "Practical biblical guidelines for maintaining purity and mutual respect.",
    ],
    googlePhotosLink: "https://photos.app.goo.gl/r3XYzsxnLNT8Sxt8A",
    isPopular: true,
  },
  {
    id: "standing-firm",
    title: "Standing Firm Without Isolation",
    subheading: "Humble Beginnings & Cultural Discernment",
    topic: "Faith vs. Culture",
    category: "faith",
    ledBy: "Maclean Banda",
    date: "May 30, 2026",
    isoDate: "2026-05-30",
    time: "Afternoon Session",
    location: "Lilongwe Central SDA Church Hall",
    verses: "Daniel 1:8, Romans 12:2",
    tag: "Our First Bible Study",
    iceBreaker:
      "How do you navigate cultural expectations without compromising your Christian values?",
    keyPoints: [
      "Standing firm in biblical truth amidst cultural pressures.",
      "Engaging the world with love and conviction without isolating ourselves.",
      "Learning from the early foundational steps of our youth fellowship.",
    ],
    googlePhotosLink: "https://photos.app.goo.gl/Nj4cX1Vfdc7iYj4BA",
    isPopular: false,
  },
];

export function getStudyById(id: string): BibleStudy | undefined {
  return STUDIES.find((s) => s.id === id);
}
