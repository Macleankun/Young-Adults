import { DINNER_META, SITE_CONFIG } from "./site";

export interface MinistryEvent {
  id: string;
  title: string;
  category: string;
  date: string;
  startIso: string;
  endIso?: string;
  time: string;
  location: string;
  dressCode?: string;
  fee?: string;
  specialGuest?: string;
  rsvpContact?: string;
  registerFormUrl?: string;
  theme?: string;
  description: string;
  googlePhotosLink: string;
  isPopular: boolean;
  isDinner?: boolean;
}

export const EVENTS: MinistryEvent[] = [
  {
    id: DINNER_META.id,
    title: DINNER_META.title,
    category: "Gala, Guest Speech & Purpose Talk",
    date: DINNER_META.dateLong,
    startIso: DINNER_META.startIso,
    endIso: DINNER_META.endIso,
    time: DINNER_META.timeDisplay,
    location: DINNER_META.venue,
    dressCode: DINNER_META.dressCode,
    fee: DINNER_META.fee,
    specialGuest:
      "Pastor Dingani Mfune (Guest Speech) & Samuel Chiwanda (Purpose Talk)",
    rsvpContact: "Gift Tchukambiri",
    registerFormUrl: SITE_CONFIG.dinnerFormUrl,
    theme: DINNER_META.theme,
    description:
      'Lilongwe Central Church Senior Youth presents the End of Year Youth Dinner: "Celebrating Treasured Moments" featuring Special Guests Pastor Dingani Mfune (Guest Speech) and Samuel Chiwanda (Purpose Talk) at Edge Water Court, Area 47. Dress Code: Black Tie | Entry: K40,000. Food, Music, Awards, Purpose Talks, and a special message from Pastor Mfune.',
    googlePhotosLink: "",
    isPopular: true,
    isDinner: true,
  },
  {
    id: "vespers",
    title: "Friday Vespers",
    category: "Opening Sabbath Worship",
    date: "June 5, 2026",
    startIso: "2026-06-05T17:30:00+02:00",
    endIso: "2026-06-05T19:00:00+02:00",
    time: "5:30 PM – 7:00 PM",
    location: "Lilongwe Central Seventh-day Adventist Church",
    description:
      "Opening Sabbath worship hosted by LCC Youth with special music by Patriarchs.",
    googlePhotosLink:
      "https://photos.google.com/album/AF1QipMtGE0gH-jmP9qKm80bbchHczyFE4jSdWngIwBY",
    isPopular: true,
  },
  {
    id: "youth-hike",
    title: "Youth Hike",
    category: "Outdoor Fellowship",
    date: "May 2026",
    startIso: "2026-05-17T07:00:00+02:00",
    time: "All Day",
    location: "Bunda Mountain",
    description:
      "An invigorating outdoor hike scaling Bunda Mountain, combining nature exploration with prayer and fellowship.",
    googlePhotosLink: "https://photos.app.goo.gl/7tNa9aDm5qhRbyFc7",
    isPopular: true,
  },
  {
    id: "youth-picnic",
    title: "Youth Picnic",
    category: "Community Gathering",
    date: "May 2026",
    startIso: "2026-05-03T13:00:00+02:00",
    time: "Afternoon",
    location: "Lilongwe Botanical Garden",
    description:
      "A relaxing afternoon of food, games, and fellowship surrounded by the beauty of nature at the Lilongwe Botanical Garden.",
    googlePhotosLink: "https://photos.app.goo.gl/HRw1SLxeXyc6V6AUA",
    isPopular: false,
  },
];

export function isEventUpcoming(event: MinistryEvent, now = new Date()): boolean {
  const cutoff = new Date(event.endIso || event.startIso);
  return cutoff.getTime() > now.getTime();
}

export function getEventById(id: string): MinistryEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}
