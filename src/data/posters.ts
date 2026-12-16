export interface PosterItem {
  id: "dinner-invite" | "pastor-mfune" | "samuel-chiwanda";
  talkType: string;
  prefix: string;
  name: string;
  fullTitle: string;
  description: string;
  dateLine: string;
  venueLine: string;
  timeAndFee: string;
  styleVariant: "invite" | "mfune" | "chiwanda";
}

export const GUEST_POSTERS: PosterItem[] = [
  {
    id: "dinner-invite",
    talkType: "Official Invitation",
    prefix: "YOU ARE INVITED TO THE",
    name: "END OF YEAR YOUTH DINNER",
    fullTitle: "End of Year Youth Dinner",
    description:
      "Lilongwe Central Church Senior Youth invites you to the End of Year Youth Dinner with live music, awards, and Purpose Talks under the theme Celebrating Treasured Moments. Payments go to Gift Tchukambiri (Bank: 1009606536, Airtel Money: 0984347819). RSVP on +265 (0) 993 961 668.",
    dateLine: "Sat, 19 Dec 2026",
    venueLine: "Edge Water Court, Area 47",
    timeAndFee: "6:00 PM prompt, Black Tie, K40,000",
    styleVariant: "invite",
  },
  {
    id: "pastor-mfune",
    talkType: "Guest Speech",
    prefix: "PASTOR",
    name: "DINGANI MFUNE",
    fullTitle: "Pastor Dingani Mfune",
    description:
      "Pastor Dingani Mfune joins us as our guest speaker for the Lilongwe Central Church Senior Youth End of Year Dinner.",
    dateLine: "Sat, 19 Dec 2026",
    venueLine: "Edge Water Court, Area 47",
    timeAndFee: "6:00 PM to 11:00 PM, Black Tie, K40,000",
    styleVariant: "mfune",
  },
  {
    id: "samuel-chiwanda",
    talkType: "Purpose Talk",
    prefix: "",
    name: "SAMUEL CHIWANDA",
    fullTitle: "Samuel Chiwanda",
    description:
      "Samuel Chiwanda will lead our Purpose Talk, sharing practical encouragement and vision as we head into the new year.",
    dateLine: "Sat, 19 Dec 2026",
    venueLine: "Edge Water Court, Area 47",
    timeAndFee: "6:00 PM to 11:00 PM, Black Tie, K40,000",
    styleVariant: "chiwanda",
  },
];
