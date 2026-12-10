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
    fullTitle: "End of Year Youth Dinner — Official Invitation",
    description:
      "Lilongwe Central Church Senior Youth invites you to the End of Year Youth Dinner: Music & Awards, Purpose Talks, and Celebrating Treasured Moments. Bank Account: 1009606536 (Gift Tchukambiri) · Airtel Money: 0984347819 · RSVP: +265 (0) 993 961 668.",
    dateLine: "SAT. 19TH DECEMBER 2026",
    venueLine: "EDGE WATER COURT, AREA 47",
    timeAndFee: "6:00 PM prompt · Black Tie · K40,000",
    styleVariant: "invite",
  },
  {
    id: "pastor-mfune",
    talkType: "Speech",
    prefix: "PASTOR",
    name: "DINGANI MFUNE",
    fullTitle: "Pastor Dingani Mfune — Guest Speech",
    description:
      "We are honoured to welcome Pastor Dingani Mfune as our Special Guest for the Guest Speech at the Lilongwe Central Church Senior Youth End of Year Dinner.",
    dateLine: "SAT. 19TH DECEMBER 2026",
    venueLine: "EDGE WATER COURT, AREA 47",
    timeAndFee: "6:00 PM – 11:00 PM · Black Tie · K40,000",
    styleVariant: "mfune",
  },
  {
    id: "samuel-chiwanda",
    talkType: "Purpose Talk",
    prefix: "",
    name: "SAMUEL CHIWANDA",
    fullTitle: "Samuel Chiwanda — Purpose Talk",
    description:
      "Get ready for a real, powerful, and inspiring Purpose Talk by Samuel Chiwanda that will challenge you and set you up for the new year.",
    dateLine: "SAT. 19TH DECEMBER 2026",
    venueLine: "EDGE WATER COURT, AREA 47",
    timeAndFee: "6:00 PM – 11:00 PM · Black Tie · K40,000",
    styleVariant: "chiwanda",
  },
];
