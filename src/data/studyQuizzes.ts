export interface StudyQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const STUDY_QUIZZES: Record<string, StudyQuizQuestion[]> = {
  courtship: [
    {
      question:
        "According to our Courtship & Marriage series, what is the healthy biblical progression?",
      options: [
        "Instant engagement -> 3 months courtship -> Wedding",
        "Friendship -> Dating -> Courtship -> Marriage",
        "Secret talking stage -> Wedding -> Friendship",
        "Campus trophy dating -> Marriage",
      ],
      correctIndex: 1,
      explanation:
        "Our elders emphasized moving intentionally through Friendship, Dating, Courtship, and Marriage so character is revealed before the altar.",
    },
    {
      question:
        "Which red flag did our married mentors call out during the session?",
      options: [
        "Someone who wants to pray together before big decisions",
        "Someone you cannot comfortably say 'Let us pray together' with",
        "Someone who introduces you to their family during serious courtship",
        "Someone who prefers an affordable pastor-blessed chinkhoswe",
      ],
      correctIndex: 1,
      explanation:
        "Spiritual compatibility matters deeply: if you cannot pray together naturally, that is a major red flag — never rely on the 'they will change later' myth.",
    },
    {
      question:
        "What did our church mentors say about walking away during the dating stage if you discover incompatibility?",
      options: [
        "It is a sin to ever end a dating relationship",
        "You must stay and hope marriage fixes it",
        "There is no sin in respectfully walking away while dating",
        "You should ghost them without communicating",
      ],
      correctIndex: 2,
      explanation:
        "Dating is purposeful discernment: 'There is no sin in walking away while you are dating. We are also being assessed just as much as we are assessing them.'",
    },
    {
      question:
        "Which Scripture anchor opened our conversation about walking together in agreement?",
      options: ["Amos 3:3", "Jonah 2:1", "Philemon 1:4", "Jude 1:9"],
      correctIndex: 0,
      explanation:
        "Amos 3:3 asks: 'Can two walk together, unless they are agreed?' — reminding us to align on faith, values, and vision early.",
    },
  ],
  "drugs-substance-abuse": [
    {
      question:
        "Why did Dr. H. Sigauke warn against quitting severe physical addictions (like alcohol or opioids) cold turkey alone?",
      options: [
        "Because it takes too long",
        "Abrupt withdrawal can be medically fatal and needs supervised tapering",
        "Because hobbies replace medical care completely",
        "Because only street drugs cause withdrawal",
      ],
      correctIndex: 1,
      explanation:
        "Severe physical dependence on alcohol, pethidine, or morphine requires medically supervised tapering alongside therapy and family support.",
    },
    {
      question:
        "What is the difference between a 'lapse' and a 'relapse' discussed during our recovery session?",
      options: [
        "They mean the exact same thing",
        "A lapse is a single slip; a relapse is returning to active, ongoing use",
        "A lapse only applies to smartphones",
        "A relapse means you can never recover",
      ],
      correctIndex: 1,
      explanation:
        "Recovery isn't always a straight line. Recognizing a single lapse quickly helps you get back up with honesty and support before it becomes a full relapse.",
    },
    {
      question:
        "Which everyday habit did Nyasha & Milase warn can quietly become a hidden addiction even for church youth?",
      options: [
        "Passive scrolling on TikTok, sugar, workaholism, and high-taurine energy drinks",
        "Drinking water and sleeping 8 hours",
        "Joining a small 4-person prayer circle",
        "Learning a hands-on creative hobby",
      ],
      correctIndex: 0,
      explanation:
        "Abstaining from alcohol doesn't automatically make us addiction-free — unprocessed pain often leaks into TikTok scrolling, energy drinks, or compulsive habits.",
    },
    {
      question:
        "What promise in John 10:10 anchored our vision for true wholeness and healing?",
      options: [
        "That Christians never feel tempted",
        "That Jesus came so we may have life, and have it to the full",
        "That you must solve addiction without therapy",
        "That past mistakes disqualify you from church",
      ],
      correctIndex: 1,
      explanation:
        "John 10:10 reminds us Jesus offers abundant life — combining radical honesty before God, wise medical/CBT help, and judgment-free fellowship.",
    },
  ],
  "masks-we-wear": [
    {
      question:
        "Which biblical leader cried 'Lord, how long?' in Psalm 13 and was STILL called a man after God's own heart?",
      options: ["King David", "King Saul", "Balaam", "Herod"],
      correctIndex: 0,
      explanation:
        "David brought his raw grief and anxiety straight to God in Psalm 13. God isn't asking you to hide your pain behind a fake smile.",
    },
    {
      question:
        "According to counselor Thokozile Kadango, what quietly kills joy and blocks personal healing?",
      options: [
        "Talking honestly with a church mentor",
        "Constant comparison and blaming others for every wound",
        "Joining a fitness or prayer circle",
        "Asking family for help when life breaks down",
      ],
      correctIndex: 1,
      explanation:
        "Comparison kills joy, and true healing begins when we take ownership of our growth instead of wearing the 'mask of strength.'",
    },
    {
      question:
        "What did our session say about returning home to regroup if life falls apart — even at age 35?",
      options: [
        "It proves you failed permanently",
        "It is strength, not failure — never be too proud to ask for help",
        "You should keep hiding it from everyone",
        "Only teenagers are allowed to ask for support",
      ],
      correctIndex: 1,
      explanation:
        "Swallowing pride and leaning on family, church mentors, and Adventist health professionals is a brave step toward rebuilding.",
    },
    {
      question:
        "Which comforting promise in Psalm 34:18 speaks directly to anyone silently hurting?",
      options: [
        "The Lord is close to the brokenhearted and saves those crushed in spirit",
        "Strong people never cry",
        "Wait until you feel perfect before coming to church",
        "Never share burdens with anyone",
      ],
      correctIndex: 0,
      explanation:
        "Psalm 34:18 assures us that God draws closest when our spirit feels crushed.",
    },
  ],
  "gossip-and-profanity": [
    {
      question:
        "What was the 'Circuit-Breaker Test' shared in our Gossip & Profanity study?",
      options: [
        "Checking if the story is at least 50% true",
        "Asking: 'Would you be okay if I tell this person what you're saying right now?'",
        "Only sharing it in a private WhatsApp chat",
        "Adding 'we should pray for them' at the end",
      ],
      correctIndex: 1,
      explanation:
        "If someone says 'No, it's a secret!' when you ask if you can tell the person directly, it's gossip — even when the facts are true.",
    },
    {
      question:
        "What practical accountability habit did Cole share to break swearing habits?",
      options: [
        "A 100 Kwacha swear-jar sent to his mum",
        "Stopping talking altogether for a month",
        "Ignoring explicit playlists in the dorm",
        "Waiting until graduation to change",
      ],
      correctIndex: 0,
      explanation:
        "Concrete accountability (like a 100 Kwacha swear-jar) plus auditing our playlists and dorm environment beats vague good intentions.",
    },
    {
      question:
        "Which verse warns that 'by beholding we become changed' — showing why explicit media numbs our conscience?",
      options: [
        "2 Corinthians 3:18",
        "Genesis 1:1",
        "Psalm 117:1",
        "3 John 1:2",
      ],
      correctIndex: 0,
      explanation:
        "2 Corinthians 3:18 shows that what we repeatedly listen to, watch, and dwell on quietly shapes our speech and character.",
    },
    {
      question:
        "According to our elders, what two ways does prayer work when you are stuck in a harsh dorm or workplace?",
      options: [
        "Prayer only works if everyone else converts instantly",
        "Either God changes the situation, or He changes and strengthens you within it",
        "Prayer replaces setting calm boundaries",
        "Prayer is only for church Sabbath mornings",
      ],
      correctIndex: 1,
      explanation:
        "Just like Stephen in Acts 7 and the Waldenses, prayer either shifts the environment or transforms your peace and courage right in the middle of it.",
    },
  ],
  "sex-and-romance": [
    {
      question:
        "How does Genesis 2:24–25 describe God's original design for intimacy?",
      options: [
        "As something dirty and shameful even in marriage",
        "As God's good gift created for deep intimacy without shame inside marriage",
        "As something purely for casual dating",
        "As a taboo topic the church should never discuss",
      ],
      correctIndex: 1,
      explanation:
        "Sex is God's good design — not shameful at all, simply reserved for the safety, dignity, and lifelong covenant of marriage.",
    },
    {
      question:
        "What practical boundary advice did Auntie Talita share for protecting purity while dating?",
      options: [
        "Rely purely on willpower in dark isolated hangouts",
        "Meet in open public spaces or family sitting rooms — even bring a little cousin along!",
        "Never talk about boundaries until after getting engaged",
        "Avoid having shared hobbies together",
      ],
      correctIndex: 1,
      explanation:
        "Smart environmental boundaries beat willpower alone: meet in open spaces, declare non-negotiables early, and build real friendship through healthy activities.",
    },
    {
      question:
        "What did our study affirm for anyone who stumbled in the past or suffered trauma, and has now repented and chosen healing?",
      options: [
        "They are permanently second-class Christians",
        "Grace and a clean slate are real — they stand 100% forgiven and whole before God",
        "They should never attend Young Adults discussions",
        "Healing is impossible",
      ],
      correctIndex: 1,
      explanation:
        "Christ's grace restores completely. Past mistakes or trauma never define your worth in God's eyes.",
    },
    {
      question:
        "What truly measures readiness for marriage according to our Youth Advisors?",
      options: [
        "Reaching one magic birthday age",
        "Spiritual maturity, emotional healing, and financial responsibility",
        "Having an expensive wedding venue",
        "Falling in love at first sight",
      ],
      correctIndex: 1,
      explanation:
        "Readiness is built on character, emotional maturity, and steady responsibility — not rushing while still neglecting school or personal growth.",
    },
  ],
  "standing-firm": [
    {
      question:
        "Which biblical young adult purposed in his heart not to defile himself while still serving excellently in Babylon?",
      options: ["Daniel (Daniel 1:8)", "Goliath", "Achan", "Demas"],
      correctIndex: 0,
      explanation:
        "Daniel 1:8 models standing firm with grace and excellence without retreating into bitter isolation.",
    },
    {
      question:
        "What does Romans 12:2 call young believers to do amidst cultural pressure?",
      options: [
        "Blend in completely so nobody notices your faith",
        "Do not conform to the pattern of this world, but be transformed by the renewing of your mind",
        "Cut off all contact with non-Adventist classmates",
        "Argue angrily online every day",
      ],
      correctIndex: 1,
      explanation:
        "True transformation starts in the mind and heart, empowering us to love others warmly while keeping clear biblical convictions.",
    },
    {
      question:
        "What does 'Standing Firm Without Isolation' mean practically on campus or at work?",
      options: [
        "Engaging people with kindness and integrity while holding clear biblical convictions",
        "Hiding your faith until Sabbath morning",
        "Refusing to be friendly with anyone outside church",
        "Compromising values whenever peers laugh",
      ],
      correctIndex: 0,
      explanation:
        "Jesus called us salt and light — present right in our communities, yet distinct in love, honesty, and devotion.",
    },
    {
      question:
        "Why did our Young Adults fellowship start Sabbath afternoon study circles?",
      options: [
        "To build a safe, honest community where young people apply Scripture to real life",
        "To lecture without letting anyone ask questions",
        "To replace personal Bible study",
        "Only for social media photos",
      ],
      correctIndex: 0,
      explanation:
        "From our very first study, the goal has been honest fellowship, real-life questions, and growing together in Christ.",
    },
  ],
};
