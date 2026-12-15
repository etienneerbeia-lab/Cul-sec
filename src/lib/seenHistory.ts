// Côté navigateur : historique des contenus vus sur cet appareil (voir
// history.ts). Tout échec de localStorage (navigation privée, quota) est
// ignoré : on perd seulement l'anti-répétition.
import { HISTORY_MAX_PER_DEVICE } from "./history";

const KEY = "cs_seen_v1";
let cache: string[] | null = null;

export function readSeenHistory(): string[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : [];
  } catch {
    cache = [];
  }
  return cache;
}

// Ajoute les ids de la partie en cours (les plus récents à la fin). On
// n'écrit que s'il y a du nouveau ; les ids déjà connus repassent alors en
// fin de liste.
export function rememberSeen(ids: string[] | undefined): void {
  if (!ids?.length) return;
  const list = readSeenHistory();
  const known = new Set(list);
  const mine = ids.filter((id) => !id.startsWith("custom-"));
  if (!mine.some((id) => !known.has(id))) return;
  const now = new Set(mine);
  cache = [...list.filter((id) => !now.has(id)), ...mine].slice(-HISTORY_MAX_PER_DEVICE);
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // quota ou navigation privée : tant pis
  }
}
