import type { SynchroGroup, SynchroResult } from "./types";

export const SYNCHRO_THEMES_PER_ROUND = 3;
export const SYNCHRO_WRITE_MS = 30000;
export const SYNCHRO_REVEAL_MS = 14000;
export const SYNCHRO_MAX_LEN = 24;
export const SYNCHRO_OUT_GULPS = 2;
export const SYNCHRO_NOSYNC_GULPS = 1;

const ARTICLES = /^(?:de l'|l'|d'|(?:les|le|la|une|un|des|du|de la)\s+)/;

// Deux mots « pareils » pour Synchro : sans casse, accents, article,
// ponctuation ni pluriel simple. « Les Fraises » = « fraise ».
export function normalizeWord(raw: string): string {
  let s = raw
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
  s = s.replace(ARTICLES, "");
  s = s.replace(/[^a-z0-9]+/g, "");
  if (s.length > 3 && /[sx]$/.test(s)) s = s.slice(0, -1);
  return s;
}

export function cleanWord(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim().slice(0, SYNCHRO_MAX_LEN);
}

// Regroupe les mots et désigne qui boit. `order` fixe l'ordre d'affichage
// (ordre de table) et départage les orthographes à égalité.
export function scoreSynchro(prompt: string, order: string[], words: Record<string, string>): SynchroResult {
  const byKey = new Map<string, string[]>();
  for (const slug of order) {
    const w = words[slug] ?? "";
    const key = normalizeWord(w);
    if (!key) continue;
    byKey.set(key, [...(byKey.get(key) ?? []), slug]);
  }
  const groups: SynchroGroup[] = [...byKey.values()]
    .map((slugs) => {
      const spellings = new Map<string, number>();
      slugs.forEach((s) => spellings.set(words[s], (spellings.get(words[s]) ?? 0) + 1));
      let label = words[slugs[0]];
      spellings.forEach((n, sp) => {
        if (n > (spellings.get(label) ?? 0)) label = sp;
      });
      return { label, slugs };
    })
    .sort((a, b) => b.slugs.length - a.slugs.length);
  const top = groups[0]?.slugs.length ?? 0;
  const full: Record<string, string> = {};
  order.forEach((s) => (full[s] = words[s] ?? ""));
  if (top < 2) return { prompt, words: full, groups, majority: [], outsiders: [...order], noSync: true };
  const majority = groups.filter((g) => g.slugs.length === top).flatMap((g) => g.slugs);
  const outsiders = order.filter((s) => !majority.includes(s));
  return { prompt, words: full, groups, majority, outsiders, noSync: false };
}
