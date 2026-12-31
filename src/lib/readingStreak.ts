const STREAK_STORAGE_KEY = "ya_reading_streak_v1";
export const STREAK_UPDATED_EVENT = "ya-reading-streak-updated";

export interface ReadingStreakState {
  streak: number;
  longest: number;
  totalDays: number;
  lastDate: string | null; // Local YYYY-MM-DD
  activeToday: boolean;
}

interface StoredStreak {
  streak: number;
  longest: number;
  totalDays: number;
  lastDate: string | null;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

export function getReadingStreak(): ReadingStreakState {
  if (typeof window === "undefined") {
    return {
      streak: 0,
      longest: 0,
      totalDays: 0,
      lastDate: null,
      activeToday: false,
    };
  }

  try {
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (!raw) {
      return {
        streak: 0,
        longest: 0,
        totalDays: 0,
        lastDate: null,
        activeToday: false,
      };
    }

    const parsed = JSON.parse(raw) as Partial<StoredStreak>;
    const today = getLocalDateKey();
    const yesterday = getYesterdayKey();
    const lastDate = typeof parsed.lastDate === "string" ? parsed.lastDate : null;
    const storedStreak = Number(parsed.streak) || 0;
    const longest = Number(parsed.longest) || storedStreak;
    const totalDays = Number(parsed.totalDays) || storedStreak;

    const isStillAlive = lastDate === today || lastDate === yesterday;
    return {
      streak: isStillAlive ? storedStreak : 0,
      longest,
      totalDays,
      lastDate,
      activeToday: lastDate === today,
    };
  } catch {
    return {
      streak: 0,
      longest: 0,
      totalDays: 0,
      lastDate: null,
      activeToday: false,
    };
  }
}

export function recordReadingActivity(): {
  state: ReadingStreakState;
  incrementedToday: boolean;
} {
  const current = getReadingStreak();
  if (typeof window === "undefined") {
    return { state: current, incrementedToday: false };
  }

  const today = getLocalDateKey();
  if (current.lastDate === today) {
    return { state: current, incrementedToday: false };
  }

  const yesterday = getYesterdayKey();
  const nextStreak = current.lastDate === yesterday ? current.streak + 1 : 1;
  const nextLongest = Math.max(current.longest, nextStreak);
  const nextTotal = current.totalDays + 1;

  const stored: StoredStreak = {
    streak: nextStreak,
    longest: nextLongest,
    totalDays: nextTotal,
    lastDate: today,
  };

  try {
    window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(stored));
    window.dispatchEvent(new Event(STREAK_UPDATED_EVENT));
  } catch {
    // ignore storage failures
  }

  return {
    state: {
      ...stored,
      activeToday: true,
    },
    incrementedToday: true,
  };
}
