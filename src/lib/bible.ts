export interface ParsedVerse {
  reference: string;
  url: string;
}

export function parseBibleVerses(versesText: string): ParsedVerse[] {
  return versesText
    .split(/[,;]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((reference) => ({
      reference,
      url: `https://www.biblegateway.com/passage/?search=${encodeURIComponent(
        reference
      )}&version=NKJV`,
    }));
}
