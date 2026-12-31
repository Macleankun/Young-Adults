export type PatchNoteCategory =
  | "feature"
  | "books"
  | "content"
  | "improvement";

export interface PatchNoteItem {
  category: PatchNoteCategory;
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
}

export interface PatchNoteRelease {
  id: string;
  version: string;
  date: string;
  headline: string;
  summary: string;
  isLatest?: boolean;
  items: PatchNoteItem[];
}

export const PATCH_NOTES: PatchNoteRelease[] = [
  {
    id: "v2-11",
    version: "Update 2.11",
    date: "December 2026",
    headline: "Animated Lilongwe Sunset Horizon, Offline App Mode, Story Cards & Study Topic Voter",
    summary:
      "Replaced the boxed countdown with a living Lilongwe sunset horizon animation, added offline reading cache and Home Screen app install, launched a 9:16 WhatsApp Status and Story Card generator, and added live voting for upcoming Bible study topics.",
    isLatest: true,
    items: [
      {
        category: "improvement",
        title: "Animated Lilongwe Sunset Horizon Countdown",
        description:
          "Watch the golden sun glide along the Lilongwe sky arc toward silhouetted acacia hills paired with clean gradient editorial numerals and a live sunset progress beam.",
        href: "/",
        linkLabel: "See It on Home",
      },
      {
        category: "feature",
        title: "9:16 WhatsApp Status & Story Card Generator",
        description:
          "Turn the daily Verse of the Day, any Ellen G. White book paragraph, or any Bible study quote into a crisp 1080x1920 vertical image ready to download or share straight to WhatsApp Status and Instagram Stories.",
        href: "/",
        linkLabel: "Create a Story Card",
      },
      {
        category: "feature",
        title: "Interactive Sabbath Afternoon Topic Voter",
        description:
          "Upvote the real-life Bible study topics you want us to tackle next at Area 14, or add your own topic straight to the live ballot on the Bible Studies page.",
        href: "/studies",
        linkLabel: "Vote on Next Study",
      },
      {
        category: "feature",
        title: "Installable Home Screen App & Offline Reading Cache",
        description:
          "Add LCC Young Adults right to your phone's home screen and keep opened Sabbath School lessons and Ellen G. White books readable even when mobile data drops during church.",
        href: "/library",
        linkLabel: "Open Offline-Ready Library",
      },
    ],
  },
  {
    id: "v2-10",
    version: "Update 2.10",
    date: "December 2026",
    headline: "Fireside Walk-In on Every Visit, Lilongwe Sabbath Sunset Countdown & Daily Reading Streak",
    summary:
      "Made the Prayer Sanctuary come alive every time you open it with staggered fireside arrivals and tap-to-prayer jumping, added a live Lilongwe Sabbath sunset timer, and introduced a private daily reading streak badge.",
    items: [
      {
        category: "feature",
        title: "Fireside Walk-In Every Visit & Tap to Jump to Any Prayer",
        description:
          "Every time you open the Prayer Sanctuary tab, the outlined people around the fire walk up to take their seats and blink naturally in the firelight. Tap any seated person to scroll right to their prayer and spotlight it.",
        href: "/prayer",
        linkLabel: "Open Prayer Sanctuary",
      },
      {
        category: "feature",
        title: "Live Lilongwe Sabbath Sunset Countdown",
        description:
          "See how long until Sabbath begins (or closes) based on real Lilongwe, Malawi sunset times right below the Home hero and inside the Sabbath School header.",
        href: "/",
        linkLabel: "See Countdown on Home",
      },
      {
        category: "feature",
        title: "Private Daily Reading Streak Badge",
        description:
          "Track your personal daily habit in the Word across Sabbath School lessons and all 18 Ellen G. White books, saved privately on your own device with your best streak count.",
        href: "/sabbath-school",
        linkLabel: "Start Your Streak",
      },
    ],
  },
  {
    id: "v2-9",
    version: "Update 2.9",
    date: "December 2026",
    headline: "Christian Lo-Fi Bible Study Music, Animated Fireside People & Study Export",
    summary:
      "Added a built-in Christian Lo-Fi hymns and worship player across the site, animated people who walk up to sit and blink around the Prayer Sanctuary fire, automatic live refreshes, and one-tap highlight search and export in the EGW Library.",
    items: [
      {
        category: "feature",
        title: "Christian Lo-Fi Hymns & Worship Music Player",
        description:
          "Play four curated instrumental Christian Lo-Fi mixes right beneath the looping Bible reader or inside the Sabbath School and Ellen G. White readers. Switch stations anytime and keep listening as you browse between pages.",
        href: "/sabbath-school",
        linkLabel: "Listen While Reading",
      },
      {
        category: "feature",
        title: "Animated Fireside Gatherers Around the Prayer Fire",
        description:
          "Whenever someone submits a prayer or praise on the Prayer Sanctuary page, a glowing outline of a person walks in to take a seat around the fire and blinks naturally in the firelight alongside everyone else gathered there.",
        href: "/prayer",
        linkLabel: "Visit Prayer Sanctuary",
      },
      {
        category: "improvement",
        title: "Live Auto-Updating Prayer Wall, Check-Ins & Community Feed",
        description:
          "Prayers, flames lit, Sabbath check-ins, headcount RSVPs, Burden Basket slips, and Q&A replies now refresh automatically every 30 seconds while you have the page open.",
        href: "/community",
        linkLabel: "Open Community Board",
      },
      {
        category: "feature",
        title: "Search & Export Your EGW Highlights and Notes",
        description:
          "Filter your saved highlights and personal notes inside any Ellen G. White book, copy a formatted summary in one tap, or share your favorite takeaways directly on WhatsApp.",
        href: "/library",
        linkLabel: "Open EGW Library",
      },
    ],
  },
  {
    id: "v2-8",
    version: "Update 2.8",
    date: "December 2026",
    headline: "AY Logo Colorway, Crackling Prayer Fire, Lo-Fi Bible Study Loop & 5 New Peer Features",
    summary:
      "Refreshed the whole site in our official Sunset Amber and Cross Crimson logo palette, upgraded the Prayer Sanctuary fire with crackling audio, added a looping lo-fi Bible reader scene, and launched five new ways to connect with one another.",
    items: [
      {
        category: "improvement",
        title: "Obsidian, Sunset Amber & Cross Crimson Palette",
        description:
          "Matched the site's colors directly to the Adventist Youth logo with deep Obsidian dark stages, Cross Crimson accents, Sunset Amber highlights, and Warm Paper reading surfaces.",
        href: "/",
        linkLabel: "Explore Front Page",
      },
      {
        category: "feature",
        title: "Seamless Campfire Prayer Sanctuary + Crackling Fire Sound",
        description:
          "Blended the glowing prayer fire smoothly into the night sanctuary and added a live crackling campfire sound toggle right beneath the flame so you can listen while praying for friends.",
        href: "/prayer",
        linkLabel: "Visit Prayer Sanctuary",
      },
      {
        category: "feature",
        title: "Looping Lo-Fi Bible Reader Animation",
        description:
          "Added a calm, custom-matched lo-fi study scene featuring a young adult reading Scripture under a warm amber desk lamp and turning a page every 5 seconds.",
        href: "/sabbath-school",
        linkLabel: "See It in Sabbath School",
      },
      {
        category: "feature",
        title: "Sabbath Check-In, Live Headcount RSVP & Burden Basket",
        description:
          "Share a quick one-tap mood check-in for the week, tap 'I'm Coming This Sabbath' (or '+ Bringing a Friend') to join the live Area 14 headcount, and drop anonymous slips in the Burden Basket for peer encouragement.",
        href: "/community",
        linkLabel: "Open Community Hub",
      },
      {
        category: "feature",
        title: "Shared EGW Highlights & Interactive Bible Study Quizzes",
        description:
          "Share any paragraph you highlight inside the 18-book Ellen G. White Reader straight to the Community Shared Highlights feed, and test yourself with a 4-question interactive quiz at the end of every Bible study.",
        href: "/studies/gossip-and-profanity",
        linkLabel: "Try a Study Quiz",
      },
    ],
  },
  {
    id: "v2-7",
    version: "Update 2.7",
    date: "December 2026",
    headline: "Live Debate Polls, Peer Reactions, Night Reader & HD WebP Speed",
    summary:
      "Made the site much more interactive between members with live Sabbath Circle polls, one-tap Amen and Great Point reactions, comfortable Night Mode reading, WhatsApp quote sharing, and faster HD WebP photos.",
    items: [
      {
        category: "feature",
        title: "Live 'Take a Stand' Community Polls",
        description:
          "Vote anonymously on four real debate questions from our Sabbath Bible studies on the Home page and Q&A Board, see live group percentages immediately, and drop a quick take for everyone to read.",
        href: "/community",
        linkLabel: "Vote in Live Polls",
      },
      {
        category: "feature",
        title: "One-Tap Amen, Great Point & Praying Reactions",
        description:
          "Encourage one another directly on any post on the Community Q&A Board with live peer reactions alongside replies.",
        href: "/community",
        linkLabel: "Visit Q&A Board",
      },
      {
        category: "feature",
        title: "Night Mode Toggle in Sabbath School & EGW Readers",
        description:
          "Switch effortlessly between Warm Paper and comfortable low-glare Night Mode while reading Sabbath School lessons or any of the 18 Ellen G. White books.",
        href: "/sabbath-school",
        linkLabel: "Try Night Mode",
      },
      {
        category: "improvement",
        title: "One-Tap Quote Sharing & Faster HD WebP Photos",
        description:
          "Added Copy and Share on WhatsApp buttons under every Memorable Quote in our Bible studies, and upgraded all 17 HD fellowship photos to lighter WebP files for faster loading on mobile data.",
        href: "/studies/gossip-and-profanity",
        linkLabel: "Open Bible Study",
      },
    ],
  },
  {
    id: "v2-6",
    version: "Update 2.6",
    date: "December 2026",
    headline: "Cinema Dark Redesign & Full-Bleed Photo Hero",
    summary:
      "Rebuilt the front page and navigation with a bold Cinema Dark look, edge-to-edge sliding fellowship photography, sharper typography, and alternating dark and warm light sections.",
    items: [
      {
        category: "feature",
        title: "Full-Bleed Sliding Hero Photo Showcase",
        description:
          "Replaced the boxed hero layout with a full-width, edge-to-edge photo showcase right behind a transparent floating header, featuring real fellowship photography, swipe/dot controls, and a live 24/7 Radio trigger.",
        href: "/",
        linkLabel: "Explore Front Page",
      },
      {
        category: "improvement",
        title: "Every Page Redesigned With Its Own Character & HD Photos",
        description:
          "Upgraded gallery and hero photography to crisp high resolution, gave every section (Sabbath School, EGW Library, Bible Studies, Prayer Sanctuary, Q&A Broadsheet, Events Lookbook, Beliefs, About, and Join) its own distinct layout within the Cinema Dark theme, and removed snowfall completely.",
        href: "/studies",
        linkLabel: "Explore Studies",
      },
    ],
  },
  {
    id: "v2-5",
    version: "Update 2.5",
    date: "December 2026",
    headline: "Live Panning Fellowship Gallery & Patch Notes",
    summary:
      "Brought real snapshots from our hikes, picnics, and Sabbath afternoon Bible studies right onto the front page, along with a dedicated Patch Notes page so everyone can see what is new.",
    items: [
      {
        category: "feature",
        title: "Panning Fellowship Photo Strip on Home",
        description:
          "Added a smooth, continuous left-to-right photo gallery on the front page featuring real moments from our Youth Hike, Botanical Garden Picnic, and Bible study circles. Hover to pause or tap any photo to view it full-screen and open its Google Photos album.",
        href: "/",
        linkLabel: "See It on Home",
      },
      {
        category: "feature",
        title: "Patch Notes (What's New)",
        description:
          "Added a searchable Patch Notes section on the Home page and at /patch-notes so young adults can easily track new features, added Ellen G. White books, and fresh Bible study content.",
        href: "/patch-notes",
        linkLabel: "Browse Patch Notes",
      },
      {
        category: "improvement",
        title: "Directional Panning & Click Transition Animations",
        description:
          "Added smooth left/right panning transitions when moving between pages, switching Sabbath School days, turning book chapters, or flipping through lightbox photos, paired with tactile press feedback across buttons and cards.",
        href: "/sabbath-school",
        linkLabel: "Try in Sabbath School",
      },
    ],
  },
  {
    id: "v2-4",
    version: "Update 2.4",
    date: "December 2026",
    headline: "24/7 Live Radio, Real Audio Bible Studies & Cleaner Book Layouts",
    summary:
      "Listen to 24/7 Christian radio right inside the site, revisit our real Sabbath afternoon Bible study discussions with ice breakers and room Q&A, and enjoy cleaner reading layouts across the library.",
    items: [
      {
        category: "feature",
        title: "24/7 Live Christian Radio Pop-Up Player",
        description:
          "Added Charles Stanley Radio (In Touch Ministries) to the front page. Nothing autoplays on mute when you arrive; click the card anytime to open an in-site pop-up player with sound, or switch to Mini Player mode to keep listening while browsing.",
        href: "/",
        linkLabel: "Listen on Home",
      },
      {
        category: "content",
        title: "New Bible Study: Gossip and Profanity",
        description:
          "Added our Young Adults & Ambassadors study on guarding our speech, featuring the 3-round Chinese Whispers ice breaker, scriptures read, real WhatsApp and hostel Q&A dilemmas, and a direct link to The Great Controversy.",
        href: "/studies/gossip-and-profanity",
        linkLabel: "Open Study",
      },
      {
        category: "content",
        title: "Real Discussion Notes Added Across Bible Studies",
        description:
          "Updated Courtship, Dating & Marriage, Drugs & Substance Abuse, The Masks We Wear, and Sex and Romance with actual ice breakers, clickable Questions Asked in the Room, memorable quotes from speakers and peers, and links to the Ellen G. White books cited in each session.",
        href: "/studies",
        linkLabel: "Browse All Studies",
      },
      {
        category: "improvement",
        title: "Cleaner Preface & Contents Formatting in Books",
        description:
          "Removed jumbled Table of Contents text and stray page markers inside The Desire of Ages and other books so every chapter opens cleanly.",
        href: "/library?book=desire-of-ages",
        linkLabel: "Open The Desire of Ages",
      },
    ],
  },
  {
    id: "v2-3",
    version: "Update 2.3",
    date: "December 2026",
    headline: "18 Ellen G. White Books In-App, Study Tools & Community Q&A",
    summary:
      "Every book in our Spirit of Prophecy collection is now readable directly on the website with personal study tools, alongside a shared Community Q&A Board and a major Sabbath School upgrade.",
    items: [
      {
        category: "books",
        title: "14 More Ellen G. White Classics Now Readable In-App",
        description:
          "Expanded the library to 18 full books you can read directly inside the site (or download as PDFs), including The Desire of Ages, Messages to Young People, Patriarchs and Prophets, Prophets and Kings, Mind, Character, and Personality (Vols. 1 & 2), Education, The Ministry of Healing, Christ's Object Lessons, Thoughts From the Mount of Blessing, Early Writings, Last Day Events, Counsels on Diet and Foods, and Prayer.",
        href: "/library",
        linkLabel: "Explore All 18 Books",
      },
      {
        category: "feature",
        title: "Line Bookmarks, 3-Color Highlighting & Personal Notes",
        description:
          "Tap any paragraph while reading to mark the exact line where you stopped, highlight passages in three colors, jot down personal study notes, save chapter bookmarks, and search inside any book.",
        href: "/library?book=steps-to-christ",
        linkLabel: "Try in Steps to Christ",
      },
      {
        category: "feature",
        title: "Community Answers & Q&A Board",
        description:
          "A shared space where anyone can anonymously share answers to Sabbath School reflection questions, ask questions or leave comments on Ellen G. White books, respond to Bible study ice breakers, and reply to one another.",
        href: "/community",
        linkLabel: "Visit Q&A Board",
      },
      {
        category: "improvement",
        title: "Sabbath School Readability, Artwork & Reflection Boxes",
        description:
          "Cleaned up daily heading capitalization, removed formatting artifacts, wove official quarterly artwork into the reading view, added plain-English study edition names, fixed official study links, and added anonymous answer boxes under Questions to Explore.",
        href: "/sabbath-school",
        linkLabel: "Read This Week's Lesson",
      },
      {
        category: "improvement",
        title: "Refreshed Prayer Wall, Interactive Studies & Beliefs",
        description:
          "Redesigned the Prayer Request Wall for easier reading and encouragement, turned Bible study takeaways into checkable cards, connected Our Beliefs with Ellen G. White's writings (Fundamental Belief #18), and updated the 2026 Youth Dinner page now that the event has concluded.",
        href: "/prayer",
        linkLabel: "Open Prayer Wall",
      },
    ],
  },
  {
    id: "v2-2",
    version: "Update 2.2",
    date: "December 2026",
    headline: "Live Weekly Sabbath School & Spirit of Prophecy Library Launch",
    summary:
      "Brought weekly Seventh-day Adventist Sabbath School lessons, our first four Ellen G. White classics, and the 28 Fundamental Beliefs study guide directly onto the website.",
    items: [
      {
        category: "feature",
        title: "Live Weekly Sabbath School Reader",
        description:
          "Read each week's Young Adults, Main Adult, and Simplified Sabbath School lessons right here, with clickable Bible verses that open inline in NASB, NKJV, KJV, or ASV.",
        href: "/sabbath-school",
        linkLabel: "Open Sabbath School",
      },
      {
        category: "books",
        title: "First 4 Ellen G. White Classics & 28 Fundamental Beliefs PDF",
        description:
          "Launched our in-app reader with Steps to Christ, The Acts of the Apostles, The Adventist Home, and The Great Controversy, plus the full 28 Fundamental Beliefs guide on the Beliefs page.",
        href: "/beliefs",
        linkLabel: "View Our Beliefs",
      },
    ],
  },
  {
    id: "v2-1",
    version: "Update 2.1",
    date: "December 2026",
    headline: "Fresh Reading Layout, Prayer Wall & Fellowship Tools",
    summary:
      "Introduced a calmer, easier-to-read design along with everyday fellowship spaces for prayer, anonymous study questions, and event photo albums.",
    items: [
      {
        category: "feature",
        title: "Prayer Request Wall & Anonymous Shoe Box Q&A",
        description:
          "Share public or private prayer requests, tap 'I Prayed' to stand with someone, drop anonymous Shoe Box questions under any Bible study, and suggest future discussion topics.",
        href: "/prayer",
        linkLabel: "Visit Prayer Wall",
      },
      {
        category: "content",
        title: "Event Recaps, Photo Galleries & Leadership Directory",
        description:
          "Added photo albums from our youth hike, picnic, and vespers gatherings alongside our Area 14 church location, WhatsApp group invite, and incoming leadership announcements.",
        href: "/events",
        linkLabel: "See Events & Photos",
      },
      {
        category: "improvement",
        title: "Clean Editorial Design & Optional Snowfall Toggle",
        description:
          "Refreshed the whole site with a crisp light reading palette, clearer mobile navigation, and a gentle snowfall toggle in the footer.",
        href: "/",
        linkLabel: "Back to Home",
      },
    ],
  },
];
