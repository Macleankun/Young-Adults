export type StudyCategory = "relationships" | "wellness" | "faith";

export interface RelatedBookLink {
  id: string;
  label: string;
}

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
  extraIceBreakers?: string[];
  keyPoints: string[];
  discussionQuestions?: string[];
  memorableQuotes?: string[];
  relatedBooks?: RelatedBookLink[];
  googlePhotosLink: string;
  isPopular: boolean;
}

export const STUDIES: BibleStudy[] = [
  {
    id: "courtship",
    title: "Courtship, Dating & Marriage",
    subheading: "Friendship, Intentional Dating, Red Flags & Godly Preparation",
    topic: "Relationships & Courtship",
    category: "relationships",
    ledBy: "Church Elders & Married Mentors",
    date: "July 25 & August 8, 2026",
    isoDate: "2026-08-08",
    time: "2:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses:
      "Amos 3:3, Ecclesiastes 4:9–12, Genesis 24, Matthew 19:9, 1 Thessalonians 5:17",
    tag: "2-Part Relationship Series",
    iceBreaker:
      "Truth circle poll: Who here has ever dated, at what age did you start, and what is the real difference between casual dating and intentional courtship?",
    extraIceBreakers: [
      "Hands up if you do NOT want to get married one day — and how do we honour singleness in church?",
      "How free do you feel talking honestly with your parents about dating and courtship?",
    ],
    keyPoints: [
      "Follow the healthy progression (Friendship, Dating, Courtship, Marriage) instead of rushing from a 3-to-6 month relationship straight to the altar and discovering each other's character too late.",
      "Dating is purposeful discernment, not reckless hopping or campus 'trophy dating'. Asking 'Will you be my girlfriend?' signals exclusivity; courtship is focused marriage preparation covering faith, finances, children, careers, and family.",
      "Pray before entering a relationship, not only when problems start. Become the godly partner you are praying for ('you attract who you are') rather than clinging to a superficial checklist.",
      "Take red flags seriously and reject the 'he or she will change' myth. Deal-breakers shared by our church mothers include abuse, controlling behaviour, constant dishonesty, disrespect toward family, manipulation, and isolation.",
      "Every marriage moves past the honeymoon phase into the reality stage of bills, children, and stress. Learning how to disagree, communicate clearly, and resolve conflict during courtship prepares you for marriage.",
      "Align Malawian cultural milestones (introducing a partner at home, ankhoswe, chinkhoswe, and lobola) with serious courtship, not casual dating. A pastor-blessed chinkhoswe is a valid, affordable way to marry without letting wedding costs delay commitment.",
      "Value spiritual compatibility and never rush a non-Adventist partner into baptism just for a wedding date. At the same time, honour both respectful initiative (like Rebekah in Genesis 24) and honourable singleness (like the Apostle Paul).",
    ],
    discussionQuestions: [
      "Is it wrong to break off a dating relationship if you realize you are not compatible?",
      "Before the ring vs. after the ring: when does dating officially become courtship?",
      "Can you quietly 'scout' or observe someone before telling them your intentions, and can a woman initiate a date?",
      "At what exact stage is it right to bring a boyfriend or girlfriend home to meet your parents?",
      "How do Malawian cultural steps (home introductions, chinkhoswe, and lobola) fit into Adventist courtship?",
      "What if someone prays regularly yet lacks visible fruits like gentleness or a kind heart?",
      "How do young people navigate dating advice when they come from a single-parent home or don't feel open with their parents?",
      "What should we keep in mind when considering an interfaith relationship vs. marrying within the SDA Church?",
    ],
    memorableQuotes: [
      "\"Assumption is a very dangerous thing. Communicate clearly what your intention is.\"",
      "\"In every everyday activity we are on a stage like an interview, where somebody is observing your character.\"",
      "\"If dating and courtship are rushed in four or six months to the altar, you discover everything in marriage when it is too late.\"",
      "\"If your partner is someone you can't say 'Let us pray together' with, that is a red flag.\"",
      "\"You attract who you are. So if you want the right person, pray to God to become the right person first.\"",
      "\"The cost of the wedding should not inhibit your intention to get married.\"",
      "\"There is no sin in walking away while you are dating. We are also being assessed just as much as we are assessing them.\"",
    ],
    relatedBooks: [
      { id: "adventist-home", label: "The Adventist Home (Ch. 6)" },
      { id: "messages-to-young-people", label: "Messages to Young People" },
    ],
    googlePhotosLink: "https://photos.app.goo.gl/gboxLuiSjzyMHcgn7",
    isPopular: true,
  },
  {
    id: "drugs-substance-abuse",
    title: "Drugs & Substance Abuse",
    subheading: "Medical Realities, Hidden Addictions, Recovery & Family Healing",
    topic: "Health & Wholeness",
    category: "wellness",
    ledBy: "Dr. H. Sigauke, Nyasha Sigauke, Milase & Nyokase Madise",
    date: "July 11, 2026",
    isoDate: "2026-07-11",
    time: "2:00 PM – 4:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses:
      "John 10:10, Nehemiah 8:10, 1 Corinthians 3:16–17, Proverbs 20:1, 1 John 2:1",
    tag: "Medical + Lived Recovery",
    iceBreaker:
      "What is an affordable everyday hobby you could start this week that gives your brain a healthy escape without drugs, energy drinks, or endless scrolling?",
    extraIceBreakers: [
      "Why do society and the church often wait until someone is in a complete mental health crisis before talking honestly about well-being?",
      "What hidden or everyday habit (smartphones, TikTok, sugar, workaholism, compulsive shopping) quietly steals your peace the most?",
    ],
    keyPoints: [
      "Substance abuse spans far wider than street drugs: Dr. Sigauke unpacked alcohol, chamba, vapes, shisha, study pills, post-op opioid dependence (pethidine/tramadol), extreme practices like 'Bluetooth', and everyday stimulants like high-taurine energy drinks that spike heart rates dangerously.",
      "Never stop severe physical addictions cold turkey without medical help: abrupt withdrawal from alcohol, pethidine, or morphine can be fatal and requires medically supervised tapering — while families must avoid enabling and bring in objective professionals (such as Cognitive Behavioral Therapy).",
      "Abstaining from alcohol doesn't make church youth addiction-free: unprocessed pain leaks out through TikTok and phone addiction, sugar, workaholism, compulsive shopping, or unsafe relationships. Replace passive scrolling with active creation, hobbies, natural energy (water, sleep, smoothies, baobab coffee), and learning new skills.",
      "Know the difference between a lapse (a single slip) and a relapse (returning to active use). Recovery is not a straight line — anchor it in John 10:10 ('life to the full') and combine professional therapy with radical honesty before Jesus.",
      "Break generational cycles and heal from toxic homes: recognize 'Golden Child Syndrome', separate painful parental voices from God's true fatherhood, remember it is parents' first time being parents too, and choose like Nehemiah to rebuild what was broken.",
      "Close the church's blind spot on mental health and rehab visitation: support recovering members at facilities like St. John of God discreetly through families with small, gentle listening visits rather than judgment or intimidating crowds.",
      "Build safe, judgment-free camaraderie for drifting youth: open up to at least one trustworthy mentor or friend, invite struggling peers back to low-pressure Sabbath afternoon round tables, and form small 4-to-5 person prayer circles for them.",
    ],
    discussionQuestions: [
      "How can you tell when a friend is quietly starting to develop a substance or behavioural addiction?",
      "If someone is battling a severe addiction, is it helpful to substitute it with a 'lesser' habit like shopping, or does that miss the root?",
      "When trying to quit an addiction (substances vs. phones), should you quit cold turkey or taper off gradually?",
      "What should young people do when they still depend financially on toxic or emotionally hurtful parents whose home environment pushes them toward escapes?",
      "When recovery feels everlasting and you keep slipping, what mindset helps you handle lapses without giving up?",
      "Being vulnerable at church can feel terrifying because of gossip — how do you actually open up and find safe accountability?",
      "How should we welcome new converts who are still gradually weaning off alcohol without judging them or copying their habits?",
      "What practical steps can we take when we meet former church friends now living on the streets who still ask about church?",
    ],
    memorableQuotes: [
      "\"Turning to drug consumption or toxic escapes does not make your emotions go away; it simply pauses your awareness while unresolved pain sits beneath the surface.\" — Nyasha Sigauke",
      "\"Passive consumption makes you feel helpless; active creation changes your role. Going to therapy is a smart strategy, not a weakness.\" — Nyasha Sigauke",
      "\"If you can get off TikTok, please get off TikTok. That one is specifically designed for addiction.\" — Milase",
      "\"This is a place where nobody is going to judge you. If anyone is judging you, they are the ones who don't belong here, not you.\" — Milase",
      "\"Listen to your inner voice — who does it sound like? You might be golden, but you are not the Morning Star; and if you are not the golden child at home, you are still a golden child to God.\" — Milase",
      "\"Plenty of times struggling friends just need an ear to listen. We often show up with solutions before hearing what they are going through.\" — Barnett",
      "\"Let's welcome recovering believers without pointing fingers at them — yet without copying their wrong habits.\" — Senior Elder",
    ],
    relatedBooks: [
      { id: "ministry-of-healing", label: "The Ministry of Healing" },
      { id: "mind-character-personality-2", label: "Mind, Character & Personality (Vol. 2)" },
    ],
    googlePhotosLink: "",
    isPopular: true,
  },
  {
    id: "masks-we-wear",
    title: "The Masks We Wear",
    subheading: "Men's Mental Health Awareness, Vulnerability & Faith",
    topic: "Mental Health Awareness",
    category: "wellness",
    ledBy: "Thokozile Kadango (Mental Health Counselor)",
    date: "June 27, 2026",
    isoDate: "2026-06-27",
    time: "12:30 PM – 4:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses: "Psalm 13:1–2, 1 Samuel 13:14, Revelation 3:15–16, Psalm 34:18, 2 Corinthians 12:9",
    tag: "Men's Mental Health Month",
    iceBreaker:
      "Anonymous Burden Paper Exercise: Write down one hidden burden you have been carrying silently and place it in the basket — no names, just honesty.",
    extraIceBreakers: [
      "Since it is Men's Mental Health Awareness Month, how can young men support each other and how can young women create safe spaces for men?",
      "What emotional mask are you ready to remove this week, and what practical step toward healing can you take?",
    ],
    keyPoints: [
      "Dismantle the 'mask of strength': cultural pressure like 'men don't cry' forces young people to smile on the outside while silently breaking inside.",
      "Honest pain is deeply biblical: David cried 'Lord, how long?' (Psalm 13) and was still called a man after God's own heart. God is not asking you to hide your pain; He invites you to bring it to Him.",
      "Anonymous burdens shared in our room were real and heavy: anxiety, fear, joblessness and economic strain, carrying adult responsibilities at age 17, lukewarm spiritual ups and downs, loneliness, and unresolved grudges.",
      "Healing requires ownership and releasing comparison: you will not heal if you keep blaming others for your wounds, and comparing your timeline to everyone else kills your joy.",
      "Mobilize the Adventist professionals already inside our church: counsellors, doctors, nurses, anonymous support circles, fitness and prayer groups, and reviving youth service teams like Young Dorcas.",
      "Never be too proud to ask for help or return to family and church mentors when life falls apart — even at 35, going home to regroup is strength, not failure.",
    ],
    discussionQuestions: [
      "Why do young people hide their struggles and avoid asking for help at church?",
      "What pressures from family, society, or church culture stop young adults from being honest?",
      "How can Lilongwe Central SDA become a genuinely safer place to talk about mental health?",
      "How do you know if what you're feeling is everyday stress vs. anxiety or bipolar disorder that needs professional help?",
      "How do you stay faithful when your spiritual life feels hot one week and cold the next?",
      "How can young men support one another without mockery, and how can young women help create safe spaces for men?",
    ],
    memorableQuotes: [
      "\"You smile, but the laugh at times is empty. Showing up silently is breaking you.\"",
      "\"God is not asking you to hide your pain. He is inviting you to bring it to Him.\"",
      "\"You will not heal if you always push your wrong onto others.\"",
      "\"Comparison kills joy. Why spend your energy worrying about people who don't feed you?\"",
      "\"If you mess up in life, go back home and rebuild — even at 35.\"",
    ],
    relatedBooks: [
      { id: "mind-character-personality-1", label: "Mind, Character & Personality (Vol. 1)" },
      { id: "ministry-of-healing", label: "The Ministry of Healing" },
    ],
    googlePhotosLink: "https://photos.app.goo.gl/gHizahap4WZ4oxQJ9",
    isPopular: true,
  },
  {
    id: "gossip-and-profanity",
    title: "Gossip and Profanity",
    subheading: "Guarding Our Words, Digital Ethics & Safe Spaces",
    topic: "Faith & Character",
    category: "faith",
    ledBy: "Maclean Banda, Aunty Emma & Church Elders",
    date: "June 13, 2026",
    isoDate: "2026-06-13",
    time: "2:00 PM – 4:00 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses:
      "Romans 1:28–31, Exodus 20:16, Proverbs 6:16–19, Galatians 5:15, Matthew 12:36, 2 Corinthians 3:18",
    tag: "Young Adults & Ambassadors",
    iceBreaker:
      "Chinese Whispers (3 Rounds): Pass a sentence down the line — even when a story stays 100% accurate, is sharing someone else's private business still gossip?",
    extraIceBreakers: [
      "Which feels harder right now: giving someone a genuine compliment to their face, or judging them behind their back?",
      "If a church member accidentally posts something embarrassing in a WhatsApp group, do you screenshot it or quietly inbox them?",
    ],
    keyPoints: [
      "Gossip wears disguises: it isn't only obvious lies — it includes sharing someone's private good news without permission, careless joking, and jumping to premature judgment without facts.",
      "Scripture takes speech dead seriously: Romans 1 lists whisperers and backbiters alongside severe sins, Proverbs 6 names sowing discord as an abomination, Galatians 5:15 warns that devouring one another destroys the church, and Matthew 12:36 reminds us we answer for every word.",
      "Protect our Safe Space and practise consent: what is shared in Young Adults and Ambassadors stays confidential, backed by trusted adult mentors (Aunty Emma, Tia, Toko, and Joanna). Pray for people first instead of venting about them.",
      "Profanity goes beyond four-letter swear words: it includes cruel hostel bullying and insults that label people permanently, casually taking God's name in vain ('Oh my God'), and hyper-sexualized, objectifying slang.",
      "By beholding we become changed (2 Cor 3:18): constant exposure to explicit music, profanity-heavy films, dorm rooms, or harsh workplaces numbs your conscience until swearing feels normal. Audit your playlists and friend circles.",
      "Practical discipline beats good intentions: use concrete accountability (like Cole's 100 Kwacha swear-jar sent to his mum), write down normalized hostel habits to unlearn, pause to 'reverse' words before speaking, and keep calm, consistent boundaries like the Waldenses.",
      "Know the difference between being religious and being a Christian — and remember how prayer works in tough dorms or workplaces: either God changes the environment, or He changes you within it (like Stephen in Acts 7).",
    ],
    discussionQuestions: [
      "Can there ever be 'positive gossip', or is sharing a true story about someone behind their back still wrong?",
      "If you confide a serious mistake to your best friend and they leak it, how do young people find safe accountability?",
      "If leaked or AI-generated photos of a church member go viral online, how should a Christian respond?",
      "Why do young Christians start swearing at boarding school or campus, and what actually helps you quit?",
      "My roommates normalize vulgar profanity and explicit music all day — how do I shine as 'the light of the world' without slipping into it myself?",
      "What does shouting 'Oh my God!' over a mistake or casually calling peers 'sexy' reveal about how we view reverence and respect?",
    ],
    memorableQuotes: [
      "\"It's better to be the object of gossip walking through the fire than to be the origin who sets the fire.\" — Maclean",
      "\"The circuit-breaker test: Ask them, 'Would you be okay if I tell this person what you're saying?' If they say 'No, it's a secret,' it's gossip.\"",
      "\"If you don't have a solution and have no intention of praying for the person, don't tell somebody else — tell God first.\"",
      "\"The thoughts that you entertain become the character that you are.\" — Cole (100 Kwacha Swear Jar)",
      "\"A religious person just comes to church, worships, and goes. A Christian has met Christ, prays, and has a personal relationship with God.\"",
      "\"Prayer can change the situation, or prayer can change you. Be assured that one of the two will change.\"",
    ],
    relatedBooks: [
      { id: "great-controversy", label: "The Great Controversy (Ch. 4: The Waldenses)" },
      { id: "messages-to-young-people", label: "Messages to Young People" },
    ],
    googlePhotosLink: "",
    isPopular: true,
  },
  {
    id: "sex-and-romance",
    title: "Sex and Romance",
    subheading: "Biblical Design, Practical Boundaries & Spouse Readiness",
    topic: "Relationships & Purity",
    category: "relationships",
    ledBy: "Maclean Banda, Auntie Talita & Youth Advisors",
    date: "June 6, 2026",
    isoDate: "2026-06-06",
    time: "2:30 PM",
    location: "Lilongwe Central SDA Church Campsite",
    verses:
      "Genesis 2:24–25, Song of Songs 8:1–7, 1 Corinthians 6:18–20, Ephesians 5:3–5",
    tag: "Men vs. Women Breakout",
    iceBreaker:
      "Agree or Disagree Stand-Off: 'The church talks too much about what NOT to do in relationships, and not enough about how to actually build a healthy one.'",
    extraIceBreakers: [
      "Yes or No Debate: Is it really possible to fall in love at first sight, or is that just infatuation until you know someone's character?",
      "Men vs. Women Breakout: What are your non-negotiable top qualities in a future spouse — and which ones are you building in yourself right now?",
    ],
    keyPoints: [
      "Sex is God's good design, not something dirty or shameful — Genesis 2:24–25 shows it was created for deep intimacy without shame inside marriage, where two people are mature and ready for its responsibilities.",
      "Explain the 'why', not just the 'don'ts': young people need honest, ongoing Sabbath afternoon dialogues and practical relationship mentorship rather than silence or bare rules that push sheltered youth to rebel.",
      "Readiness for marriage is measured by spiritual maturity, emotional healing, and financial responsibility — not a magic age. If you are still struggling through school or hustling to get on your feet, focus on building yourself first.",
      "Keep clear stages between friendship, courtship, and marriage: don't treat casual friendship as marriage. Keep dating respectful and physically restrained, declare clear intentions before courtship, and involve families.",
      "Build environmental boundaries early rather than relying on willpower alone: state non-negotiables during the talking stage, meet in open public spaces or the family sitting room (never lodges or late-night dark hangouts), bring a chaperone like a younger cousin, and share real hobbies so boredom never becomes temptation.",
      "Heal yourself and expect human imperfection: both men and women challenged each other to stop demanding an impossible 100% checklist while ignoring their own growth. Work on your own healing, character, and freedom from hidden addictions (gambling, gaming, social media).",
      "Grace and a clean slate are real: while crossing sexual boundaries early creates a slippery slope, anyone who has stumbled in the past or suffered trauma can genuinely repent, heal, practise celibacy, and stand 100% forgiven and clean before God.",
    ],
    discussionQuestions: [
      "Beyond STDs, why is sex outside marriage a sin spiritually and emotionally?",
      "How do we practically set and keep healthy sexual boundaries in a hypersexualized world without isolating ourselves or becoming legalistic?",
      "If someone had premarital sex in the past, truly repented, and now practises celibacy, does God view them as 100% pure?",
      "Can victims of sexual abuse or harassment trauma heal completely and return to God whole?",
      "Do unmarried singles in their late 30s or 40s have any exception for sex outside marriage?",
      "When both spouses earn a salary, should they pool finances transparently — and can a man maturely handle a wife who earns more than him?",
      "Why do some sheltered young people rebel once they reach boarding school when rules are enforced without explaining the 'why'?",
      "How do you measure financial responsibility fairly for a young man who is a first-generation starter still building his career?",
    ],
    memorableQuotes: [
      "\"We are not saying sex is wrong. It's very right, just reserved for marriage. For those of us who think we are ready, let's get married properly!\" — Youth Advisor",
      "\"When you go to see 'bae', carry a little cousin along! Meet in the presence of people so you are not tempted.\" — Auntie Talita",
      "\"Go hustle first! If you're failing in school and need time to study, get your distinction first — stop stressing each other!\"",
      "\"Logic does not mean apathy. Don't make permanent decisions based on temporary emotions.\"",
      "\"Value yourself. Be precious, not cheap (udule, usachipe). Save that gift for marriage so you build your home on dignity and trust.\"",
      "\"Many times we look for positive qualities in others while forgetting to build them in ourselves.\"",
      "\"Don't go into a marriage bed without truly knowing your friend. We build relationships together, not apart.\"",
    ],
    relatedBooks: [
      { id: "adventist-home", label: "The Adventist Home (p. 50 & Ch. 13)" },
      { id: "messages-to-young-people", label: "Messages to Young People" },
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
