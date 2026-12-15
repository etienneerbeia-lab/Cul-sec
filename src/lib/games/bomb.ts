import { BOMB_CATEGORIES } from "../bomb/categories";
import { roundTypeById } from "../game/roundTypes";
import { fail, notNow } from "../errors";
import { drink, type GameModule, pick, pickFresh, rand, slugsInOrder } from "../game/module";
import type { GameState } from "../game/types";

// Bombe : la catégorie s'affiche, la bombe part d'un joueur au hasard.
// Pour la passer au suivant (ordre de la table), il faut taper une réponse
// de la catégorie. Le minuteur est caché ; celui qui la tient quand elle
// explose boit.
export const BOMB_MIN_MS = 20000;
export const BOMB_MAX_MS = 45000;
export const BOMB_GULPS = 3;
export const BOMB_ANSWER_MAX = 40;

// « Leffe », « leffe » et « Lèffe ! » sont la même réponse.
export function normalizeAnswer(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function nextHolder(g: GameState, slug: string): string {
  const order = slugsInOrder(g);
  return order[(order.indexOf(slug) + 1) % order.length];
}

function explode(g: GameState): void {
  const b = g.bomb!;
  b.explodedOn = b.holder;
  drink(g, b.holder, BOMB_GULPS, "La bombe lui a explosé dans les mains");
  g.lastResults = { type: "bomb", loser: b.holder };
  g.phase = "showdown";
}

export const bombModule: GameModule = {
  id: "bomb",
  minPlayers: roundTypeById("bomb").minPlayers,
  start(g, ctx) {
    const c = pickFresh(g, BOMB_CATEGORIES);
    g.bomb = {
      categoryId: c.id,
      category: c.label,
      placeholder: c.placeholder,
      holder: pick(g.playersPublic).slug,
      startedAt: ctx.now,
      explodeAt: Math.round(ctx.now + rand(BOMB_MIN_MS, BOMB_MAX_MS)),
      lastPassAt: ctx.now,
      answers: [],
    };
    g.phase = "bomb";
  },
  act(g, slug, a, ctx) {
    const b = g.bomb;
    if (g.phase !== "bomb" || !b) notNow();
    if (a.type !== "bombPass") fail(400, "Action inconnue.");
    // Passé l'heure, plus rien ne passe : elle explose chez celui qui l'a
    // (s'il n'y a pas eu de requête pile au bon moment pour le constater).
    if (ctx.now >= b.explodeAt) {
      explode(g);
      return;
    }
    if (slug !== b.holder) fail(409, "Tu n'as pas la bombe.");
    const text = typeof a.text === "string" ? a.text.trim().replace(/\s+/g, " ").slice(0, BOMB_ANSWER_MAX) : "";
    const key = normalizeAnswer(text);
    if (!key) fail(400, "Il faut une réponse pour passer la bombe.");
    if (b.answers.some((x) => normalizeAnswer(x.text) === key)) fail(409, "Déjà dit !");
    b.answers = [...b.answers, { slug, text }];
    b.holder = nextHolder(g, slug);
    b.lastPassAt = ctx.now;
  },
  pending(g) {
    const b = g.bomb;
    if (g.phase !== "bomb" || !b) return null;
    // Une attente par passage. Le délai part du dernier passage et tombe
    // pile sur l'heure (secrète) de l'explosion.
    return {
      key: `bomb:${g.round}:${b.answers.length}`,
      actors: [b.holder],
      timeoutMs: Math.max(0, b.explodeAt - b.lastPassAt),
    };
  },
  onDeadline: (g) => explode(g),
  auto(g, _slug, _ctx, { bot }) {
    // Un humain absent garde la bombe : tant pis pour lui.
    if (!bot) return null;
    const b = g.bomb!;
    const said = new Set(b.answers.map((x) => normalizeAnswer(x.text)));
    const c = BOMB_CATEGORIES.find((x) => x.id === b.categoryId);
    const pool = (c?.answers ?? []).filter((x) => !said.has(normalizeAnswer(x)));
    // Le bot sèche : il garde la bombe jusqu'à l'explosion.
    if (!pool.length) return null;
    return { type: "bombPass", text: pick(pool) };
  },
  // Un bot cherche un peu, comme un humain qui a la pression.
  botDelay: () => [2200, 6000],
};
