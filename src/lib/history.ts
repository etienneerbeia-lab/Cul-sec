// Mémoire des contenus déjà vus d'une soirée à l'autre.
//
// Chaque appareil garde (localStorage, voir seenHistory.ts) les ids des
// questions, paires de mots et mèmes tirés pendant ses parties, et les
// envoie en entrant dans un salon. Au lancement, on fusionne l'historique
// des joueurs présents dans g.seenBefore : la pioche (preferUnseen) sert
// d'abord ce que personne à la table n'a vu, puis ce qui a été vu il y a le
// plus longtemps.

// Ce qu'un appareil garde (et envoie) au plus : plusieurs soirées.
export const HISTORY_MAX_PER_DEVICE = 800;
// Ce que garde une partie après fusion.
export const SEEN_BEFORE_MAX = 1500;

const ID_RE = /^[a-z0-9-]{1,40}$/i;

// Ne garde que des ids plausibles (jamais les questions écrites par la
// table, propres à un salon), sans doublon, les plus récents en dernier.
export function cleanHistory(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (let i = raw.length - 1; i >= 0 && out.length < HISTORY_MAX_PER_DEVICE; i--) {
    const id = raw[i];
    if (typeof id !== "string" || !ID_RE.test(id) || id.startsWith("custom-") || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out.reverse();
}

// Fusionne plusieurs historiques (chacun du plus ancien au plus récent) en
// une seule liste ordonnée par récence relative : un id vu récemment par
// au moins un joueur passe en fin de liste. `latest` (ex. la partie qu'on
// vient de finir dans ce salon) compte comme le plus récent de tous.
export function mergeHistories(histories: string[][], latest: string[] = []): string[] {
  const score = new Map<string, number>();
  for (const h of histories) {
    h.forEach((id, i) => {
      const s = (i + 1) / h.length;
      if ((score.get(id) ?? -1) < s) score.set(id, s);
    });
  }
  latest.forEach((id, i) => {
    if (!id.startsWith("custom-")) score.set(id, 2 + i / Math.max(1, latest.length));
  });
  return [...score.entries()]
    .sort((a, b) => a[1] - b[1])
    .map(([id]) => id)
    .slice(-SEEN_BEFORE_MAX);
}
