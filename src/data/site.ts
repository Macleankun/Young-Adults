export const SITE_CONFIG = {
  brandName: "Young Adults",
  brandSub: "Youth Ministry",
  churchName: "Lilongwe Central Seventh-day Adventist Church",
  shortChurchName: "Lilongwe Central SDA",
  title: "Young Adults · Youth Ministry | Lilongwe Central SDA",
  description:
    "Young Adults Youth Ministry — Lilongwe Central SDA Church. Explore the End of Year Youth Dinner, Bible studies, ministry events, prayer wall, beliefs, and connect with our community.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://young-adults-six.vercel.app",
  whatsappGroupUrl:
    "https://chat.whatsapp.com/GI7XlSLguL0FToWX0IVMZz?s=cl&p=a&ilr=0",
  dinnerFormUrl:
    "https://docs.google.com/forms/d/1dpYwC3P3TJpjGhgy6flBsQOWdf0J7zMOBF1OAP5hH_8/viewform",
};

export const VENUES = {
  dinner: {
    name: "Edge Water Court, Area 47",
    city: "Lilongwe, Malawi",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Edge+Water+Court+Area+47+Lilongwe+Malawi",
  },
  church: {
    name: "Lilongwe Central Seventh-day Adventist Church",
    city: "Lilongwe, Malawi",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Lilongwe+Central+Seventh-day+Adventist+Church+Malawi",
  },
};

export const CONTACTS = {
  dinnerRsvp: {
    name: "Gift Tchukambiri",
    role: "Dinner Treasurer & RSVP Coordinator",
    phoneDisplay: "+265 (0) 993 961 668",
    phoneHref: "+265993961668",
    whatsappNumber: "265993961668",
  },
  generalInquiries: {
    name: "Maclean Banda",
    role: "Ministry Communications & Bible Studies",
    phoneDisplay: "+265 998 538 892",
    phoneHref: "+265998538892",
    whatsappNumber: "265998538892",
  },
};

export const DINNER_PAYMENT = {
  accountName: "Gift Tchukambiri",
  bankAccount: "1009606536",
  airtelMoney: "0984347819",
  ticketFee: "K40,000",
  rsvpPhoneDisplay: CONTACTS.dinnerRsvp.phoneDisplay,
  rsvpPhoneHref: CONTACTS.dinnerRsvp.phoneHref,
  note: "NB: Kindly send proof of payment along with the applicable withdrawal fee after making the payment.",
};

export const DINNER_META = {
  id: "end-of-year-dinner",
  title: "End of Year Youth Dinner",
  presenter: "Lilongwe Central Church Senior Youth",
  theme: "Celebrating Treasured Moments",
  dateDisplay: "Sat, 19th Dec 2026",
  dateLong: "Saturday, 19th December 2026",
  timeDisplay: "6:00 PM – 11:00 PM",
  venue: "Edge Water Court, Area 47",
  dressCode: "Black Tie",
  fee: "K40,000",
  startIso: "2026-12-19T18:00:00+02:00",
  endIso: "2026-12-19T23:00:00+02:00",
};

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon:
    | "home"
    | "sparkles"
    | "bookOpen"
    | "calendar"
    | "handHeart"
    | "heart"
    | "user"
    | "messageCircle";
  bottomBar: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", shortLabel: "Home", icon: "home", bottomBar: true },
  { href: "/dinner", label: "Dinner", shortLabel: "Dinner", icon: "sparkles", bottomBar: true },
  { href: "/studies", label: "Studies", shortLabel: "Studies", icon: "bookOpen", bottomBar: true },
  { href: "/events", label: "Events", shortLabel: "Events", icon: "calendar", bottomBar: false },
  { href: "/prayer", label: "Prayer Wall", shortLabel: "Prayer", icon: "handHeart", bottomBar: true },
  { href: "/beliefs", label: "Beliefs", shortLabel: "Beliefs", icon: "heart", bottomBar: false },
  { href: "/about", label: "About", shortLabel: "About", icon: "user", bottomBar: false },
  { href: "/join", label: "Join Us", shortLabel: "Join", icon: "messageCircle", bottomBar: true },
];
