export const SS_API_BASE = "https://sabbath-school.adventech.io/api/v2";
export const SS_WEB_BASE = "https://sabbath-school.adventech.io";

export type SsTrackId = "inverse" | "adult" | "easy" | "cornerstone";

export interface SsTrack {
  id: SsTrackId;
  label: string;
  subtitle: string;
  matchGroup: string;
  suffix: string;
}

export const SS_TRACKS: SsTrack[] = [
  {
    id: "inverse",
    label: "Young Adults Study",
    subtitle: "Ages 18 to 35 weekly guide",
    matchGroup: "InVerse",
    suffix: "-cq",
  },
  {
    id: "adult",
    label: "Main Adult Study",
    subtitle: "Standard church study guide",
    matchGroup: "Standard Adult",
    suffix: "",
  },
  {
    id: "easy",
    label: "Simplified Study",
    subtitle: "Shorter, easy-to-read edition",
    matchGroup: "Easy Reading",
    suffix: "-er",
  },
  {
    id: "cornerstone",
    label: "Teens & High School",
    subtitle: "Youth edition",
    matchGroup: "Cornerstone Connections",
    suffix: "-cc",
  },
];

const INVERSE_DAY_TITLE_MAP: Record<string, string> = {
  intro: "Introduction",
  ingest: "Bible Passage Study",
  interpret: "Deeper Meaning",
  inspect: "Related Scriptures",
  invite: "Living It Out",
  insight: "Ellen G. White Insight",
  inquire: "Discussion Questions",
  infocus: "Focus Study",
  inspire: "Inspiration",
};

export function formatSabbathSchoolDayTitle(rawTitle?: string): string {
  if (!rawTitle) return "";
  const trimmed = rawTitle.trim();
  const mapped = INVERSE_DAY_TITLE_MAP[trimmed.toLowerCase()];
  if (mapped) return mapped;
  // Clean any Adventech camelCase tokens like "inTro" or "inGest" embedded in titles
  return trimmed.replace(/\bin([A-Z][a-z]+)\b/g, (_match, tail: string) => {
    const key = `in${tail.toLowerCase()}`;
    return INVERSE_DAY_TITLE_MAP[key] || `In${tail.toLowerCase()}`;
  });
}

export interface SsQuarterlySummary {
  id: string;
  title: string;
  description?: string;
  human_date?: string;
  start_date?: string;
  end_date?: string;
  cover?: string;
  color_primary?: string;
  quarterly_group?: {
    name?: string;
  };
}

export interface SsLessonSummary {
  id: string;
  title: string;
  start_date?: string;
  end_date?: string;
  cover?: string;
  index?: string;
}

export interface SsQuarterlyDetail {
  quarterly: SsQuarterlySummary;
  lessons: SsLessonSummary[];
}

export interface SsDaySummary {
  id: string;
  title: string;
  date?: string;
  index?: string;
}

export interface SsPdfItem {
  id?: string;
  title?: string;
  src: string;
}

export interface SsLessonDetail {
  lesson: SsLessonSummary;
  days: SsDaySummary[];
  pdfs?: SsPdfItem[];
}

export interface SsBibleVersion {
  name: string;
  verses: Record<string, string>;
}

export interface SsDayRead {
  id: string;
  title: string;
  date?: string;
  index?: string;
  content: string;
  bible?: SsBibleVersion[];
}

export interface SsInitialSnapshot {
  quarterlies: SsQuarterlySummary[];
  track: SsTrackId;
  quarterlyData: SsQuarterlyDetail | null;
  lessonData: SsLessonDetail | null;
  dayData: SsDayRead | null;
}

export function parseAdventechDate(str?: string): Date | null {
  if (!str || typeof str !== "string") return null;
  const parts = str.split("/");
  if (parts.length !== 3) return null;
  const day = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const year = Number(parts[2]);
  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) return null;
  return new Date(year, month, day);
}

export function isDateInRange(now: Date, startStr?: string, endStr?: string): boolean {
  const start = parseAdventechDate(startStr);
  const end = parseAdventechDate(endStr);
  if (!start || !end) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return today >= start && today <= end;
}

export function filterQuarterliesByTrack(
  quarterlies: SsQuarterlySummary[],
  trackId: SsTrackId
): SsQuarterlySummary[] {
  const track = SS_TRACKS.find((t) => t.id === trackId) ?? SS_TRACKS[0];
  return quarterlies.filter((q) => {
    const groupName = q.quarterly_group?.name || "";
    if (groupName === track.matchGroup) return true;
    if (track.suffix && q.id?.endsWith(track.suffix)) return true;
    if (track.id === "adult" && q.id && /^\d{4}-\d{2}$/.test(q.id)) return true;
    return false;
  });
}

export function pickActiveQuarterly(
  list: SsQuarterlySummary[],
  now = new Date()
): SsQuarterlySummary | null {
  if (!list.length) return null;
  const active = list.find((q) => isDateInRange(now, q.start_date, q.end_date));
  if (active) return active;
  const started = list.filter((q) => {
    const d = parseAdventechDate(q.start_date);
    return d !== null && d <= now;
  });
  return started[0] ?? list[0];
}

export function pickActiveLesson(
  lessons: SsLessonSummary[],
  now = new Date()
): SsLessonSummary | null {
  if (!lessons.length) return null;
  const active = lessons.find((l) => isDateInRange(now, l.start_date, l.end_date));
  if (active) return active;
  const started = lessons.filter((l) => {
    const d = parseAdventechDate(l.start_date);
    return d !== null && d <= now;
  });
  return started.length ? started[started.length - 1] : lessons[0];
}

export function pickActiveDay(
  days: SsDaySummary[],
  now = new Date()
): SsDaySummary | null {
  if (!days.length) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const exact = days.find((d) => {
    const parsed = parseAdventechDate(d.date);
    return parsed !== null && parsed.getTime() === today.getTime();
  });
  return exact ?? days[0];
}

export async function getInitialSabbathSchoolSnapshot(
  preferredTrack: SsTrackId = "inverse"
): Promise<SsInitialSnapshot> {
  try {
    const qRes = await fetch(`${SS_API_BASE}/en/quarterlies/index.json`, {
      next: { revalidate: 3600 },
    });
    if (!qRes.ok) throw new Error(`HTTP ${qRes.status}`);
    const quarterlies: SsQuarterlySummary[] = await qRes.json();

    const filtered = filterQuarterliesByTrack(quarterlies, preferredTrack);
    const chosenQ = pickActiveQuarterly(filtered.length ? filtered : quarterlies);
    if (!chosenQ) {
      return {
        quarterlies: quarterlies.slice(0, 60),
        track: preferredTrack,
        quarterlyData: null,
        lessonData: null,
        dayData: null,
      };
    }

    const qdRes = await fetch(
      `${SS_API_BASE}/en/quarterlies/${encodeURIComponent(chosenQ.id)}/index.json`,
      { next: { revalidate: 3600 } }
    );
    const quarterlyData: SsQuarterlyDetail | null = qdRes.ok ? await qdRes.json() : null;
    const chosenLesson = quarterlyData ? pickActiveLesson(quarterlyData.lessons || []) : null;

    let lessonData: SsLessonDetail | null = null;
    let dayData: SsDayRead | null = null;

    if (chosenLesson) {
      const lRes = await fetch(
        `${SS_API_BASE}/en/quarterlies/${encodeURIComponent(chosenQ.id)}/lessons/${encodeURIComponent(chosenLesson.id)}/index.json`,
        { next: { revalidate: 3600 } }
      );
      lessonData = lRes.ok ? await lRes.json() : null;

      const chosenDay = lessonData ? pickActiveDay(lessonData.days || []) : null;
      if (chosenDay) {
        const dRes = await fetch(
          `${SS_API_BASE}/en/quarterlies/${encodeURIComponent(chosenQ.id)}/lessons/${encodeURIComponent(chosenLesson.id)}/days/${encodeURIComponent(chosenDay.id)}/read/index.json`,
          { next: { revalidate: 3600 } }
        );
        dayData = dRes.ok ? await dRes.json() : null;
      }
    }

    // Keep recent quarterlies across all tracks so switching tracks/quarters is instant
    const compactQuarterlies = quarterlies.slice(0, 80);

    return {
      quarterlies: compactQuarterlies,
      track: preferredTrack,
      quarterlyData,
      lessonData,
      dayData,
    };
  } catch {
    return {
      quarterlies: [],
      track: preferredTrack,
      quarterlyData: null,
      lessonData: null,
      dayData: null,
    };
  }
}
