import { ratio, token_sort_ratio } from "fuzzball";

export interface ScorableGroup {
  SeriesName?: string;
  Synonymns?: Record<string, string> | unknown[];
  SynonymnsV2?: Record<string, string> | unknown[];
}

export const unescapeHtml = (s: string) =>
  s
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

export const cleanText = (s: string) => unescapeHtml(s ?? "").replace(/\s+/g, " ").trim();

const normalize = (t: unknown) =>
  unescapeHtml(String(t ?? ""))
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const synonyms = (g: ScorableGroup): string[] =>
  [g.Synonymns, g.SynonymnsV2].flatMap((d) =>
    d && !Array.isArray(d) ? Object.values(d).filter((v): v is string => typeof v === "string") : []
  );

export function scoreGroup(inputTitle: string, g: ScorableGroup): number {
  const input = normalize(inputTitle);
  const inputWords = new Set(input.split(" "));
  let best = 0;

  for (const name of [g.SeriesName, ...synonyms(g)]) {
    const cand = normalize(name);
    if (!cand) continue;
    let score = Math.max(ratio(input, cand), token_sort_ratio(input, cand));
    const extra = new Set(cand.split(" ").filter((w) => !inputWords.has(w)));
    score = Math.max(0, score - Math.min(extra.size * 5, 20));
    best = Math.max(best, score);
  }
  return best;
}