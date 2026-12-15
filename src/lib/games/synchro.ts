import { roundTypeById } from "../game/roundTypes";
import { fail, notNow } from "../errors";
import { chance, drink, type GameModule, pickFresh, slugsInOrder } from "../game/module";
import type { GameState } from "../game/types";
import {
  cleanWord,
  scoreSynchro,
  SYNCHRO_NOSYNC_GULPS,
  SYNCHRO_OUT_GULPS,
  SYNCHRO_REVEAL_MS,
  SYNCHRO_THEMES_PER_ROUND,
  SYNCHRO_WRITE_MS,
} from "../synchro/engine";
import { synchroThemePool } from "../synchro/themes";

const GRACE_MS = 1500;

function closeTheme(g: GameState): void {
  const s = g.synchro!;
  const res = scoreSynchro(s.prompts[s.index], slugsInOrder(g), s.words);
  if (res.noSync) res.outsiders.forEach((slug) => drink(g, slug, SYNCHRO_NOSYNC_GULPS, "Aucune synchro"));
  else res.outsiders.forEach((slug) => drink(g, slug, SYNCHRO_OUT_GULPS, res.words[slug] ? "Hors synchro" : "Pas de mot"));
  s.history = [...s.history, res];
  s.stage = "reveal";
}

function nextTheme(g: GameState): void {
  const s = g.synchro!;
  if (s.index + 1 < s.count) {
    s.index += 1;
    s.stage = "write";
    s.words = {};
    s.responded = [];
  } else {
    g.lastResults = { type: "synchro" };
    g.phase = "showdown";
  }
}

// Un bot vise la majorité : il favorise les réponses en tête de liste.
function botWord(g: GameState): string {
  const s = g.synchro!;
  const theme = synchroThemePool(true).find((t) => t.prompt === s.prompts[s.index]);
  const answers = theme?.answers ?? ["Euh"];
  const weights = answers.map((_, i) => 1 / Math.pow(i + 1, 1.3));
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < answers.length; i++) {
    r -= weights[i];
    if (r <= 0) return chance(0.15) ? answers[i].toLowerCase() : answers[i];
  }
  return answers[0];
}

export const synchroModule: GameModule = {
  id: "synchro",
  minPlayers: roundTypeById("synchro").minPlayers,
  start(g) {
    const pool = synchroThemePool(!!g.adultMode);
    const prompts: string[] = [];
    for (let i = 0; i < SYNCHRO_THEMES_PER_ROUND; i++) {
      prompts.push(pickFresh(g, pool).prompt);
    }
    g.synchro = { index: 0, count: prompts.length, prompts, stage: "write", words: {}, responded: [], history: [] };
    g.phase = "synchro";
  },
  act(g, slug, a, ctx) {
    const s = g.synchro;
    if (g.phase !== "synchro" || !s) notNow();
    if (a.type === "synchroWord") {
      if (s.stage !== "write") notNow();
      if (!g.playersPublic.some((p) => p.slug === slug)) fail(403, "Tu ne participes pas à cette manche.");
      if (s.responded.includes(slug)) fail(409, "Tu as déjà envoyé ton mot.");
      s.words = { ...s.words, [slug]: cleanWord(a.word) };
      s.responded = [...s.responded, slug];
      if (g.playersPublic.every((p) => s.responded.includes(p.slug))) closeTheme(g);
    } else if (a.type === "synchroNext") {
      if (s.stage !== "reveal" || slug !== ctx.hostSlug) notNow();
      nextTheme(g);
    } else fail(400, "Action inconnue.");
  },
  pending(g) {
    const s = g.synchro;
    if (g.phase !== "synchro" || !s) return null;
    if (s.stage === "write") {
      const actors = g.playersPublic.filter((p) => !s.responded.includes(p.slug)).map((p) => p.slug);
      return { key: `synchro:${g.round}:${s.index}:write`, actors, timeoutMs: SYNCHRO_WRITE_MS + GRACE_MS };
    }
    return { key: `synchro:${g.round}:${s.index}:reveal`, actors: [], timeoutMs: SYNCHRO_REVEAL_MS };
  },
  onDeadline(g, ctx) {
    const s = g.synchro!;
    if (s.stage === "write") {
      // Les retardataires n'ont rien écrit : ils sont hors synchro.
      g.playersPublic.forEach((p) => {
        if (!s.responded.includes(p.slug)) synchroModule.act(g, p.slug, { type: "synchroWord", word: "" }, ctx);
      });
      if (s.stage === "write") closeTheme(g);
    } else nextTheme(g);
  },
  auto(g, _slug, _ctx, { bot }) {
    if (g.synchro?.stage !== "write") return null;
    return { type: "synchroWord", word: bot ? botWord(g) : "" };
  },
  botDelay: () => [3000, 14000],
};
