import { roundTypeById } from "../game/roundTypes";
import { fail, notNow } from "../errors";
import { drink, type GameModule, pickFresh, rand } from "../game/module";
import type { GameState } from "../game/types";
import { JUSTE_COMPTE_QUESTIONS } from "../justecompte/questions";
import type { JusteCompteQuestion, JusteCompteResult } from "../justecompte/types";

// Juste compte : une question, une réponse en nombre. Tout le monde répond
// en même temps ; le plus proche gagne, le plus loin boit. Quelqu'un tombe
// pile ? Le plus loin boit double.
export const JC_QUESTIONS_PER_ROUND = 3;
export const JC_ASK_MS = 25000;
// La droite se dessine en 3 à 5 s chez chacun, puis « Tu bois ! » (5 s
// après, voir GameApp) : on laisse le temps de tout lire.
export const JC_REVEAL_MS = 12500;
export const JC_LOSER_GULPS = 2;
export const JC_EXACT_GULPS = 4;
// Borne des réponses : assez pour la vitesse de la lumière, pas plus.
export const JC_MAX_GUESS = 9_999_999;

function startQuestion(g: GameState, now: number): void {
  const j = g.justeCompte!;
  j.stage = "ask";
  j.askedAt = now;
  j.guesses = {};
  j.responded = [];
}

// Ferme la question : classe les écarts, fait boire le ou les plus loin.
export function closeQuestion(g: GameState): JusteCompteResult {
  const j = g.justeCompte!;
  const answer = j.questions[j.index].answer!;
  const guesses: Record<string, number | null> = {};
  g.playersPublic.forEach((p) => (guesses[p.slug] = j.guesses[p.slug] ?? null));
  const gap = (s: string) => (guesses[s] === null ? Infinity : Math.abs(guesses[s]! - answer));
  const slugs = Object.keys(guesses);
  const best = Math.min(...slugs.map(gap));
  const worst = Math.max(...slugs.map(gap));
  const winners = best === Infinity ? [] : slugs.filter((s) => gap(s) === best);
  // Tout le monde à égalité : personne ne boit (seul à table : jamais).
  const losers = worst === best || slugs.length < 2 ? [] : slugs.filter((s) => gap(s) === worst);
  const exact = slugs.filter((s) => gap(s) === 0);
  const gulps = exact.length ? JC_EXACT_GULPS : JC_LOSER_GULPS;
  losers.forEach((s) => drink(g, s, gulps, guesses[s] === null ? "Pas répondu" : "Le plus loin"));
  const result: JusteCompteResult = { answer, guesses, winners, losers, exact, gulps };
  j.history = [...j.history, result];
  j.stage = "reveal";
  return result;
}

function nextQuestion(g: GameState, now: number): void {
  const j = g.justeCompte!;
  if (j.index + 1 < j.questions.length) {
    j.index += 1;
    startQuestion(g, now);
  } else {
    g.lastResults = { type: "justeCompte" };
    g.phase = "showdown";
  }
}

// Réponse d'un bot : à peu près juste, plus ou moins selon l'époque ou
// l'ordre de grandeur.
export function botGuess(q: JusteCompteQuestion): number {
  const a = q.answer!;
  const gauss = (rand(-1, 1) + rand(-1, 1) + rand(-1, 1)) / 1.5;
  if (q.kind === "year") {
    const spread = Math.max(2, Math.min(60, (2026 - a) * 0.12));
    return Math.max(0, Math.round(a + gauss * spread));
  }
  return Math.max(0, Math.min(JC_MAX_GUESS, Math.round(a * Math.exp(gauss * 0.35))));
}

export const justeCompteModule: GameModule = {
  id: "justeCompte",
  minPlayers: roundTypeById("justeCompte").minPlayers,
  start(g, ctx) {
    const questions: JusteCompteQuestion[] = [];
    for (let i = 0; i < JC_QUESTIONS_PER_ROUND; i++) {
      const q = pickFresh(
        g,
        JUSTE_COMPTE_QUESTIONS.filter((x) => !questions.some((y) => y.id === x.id))
      );
      questions.push({ ...q });
    }
    g.justeCompte = { questions, index: 0, stage: "ask", askedAt: ctx.now, guesses: {}, responded: [], history: [] };
    startQuestion(g, ctx.now);
    g.phase = "justeCompte";
  },
  act(g, slug, a, ctx) {
    const j = g.justeCompte;
    if (g.phase !== "justeCompte" || !j) notNow();
    if (a.type === "jcNext") {
      if (j.stage !== "reveal") notNow();
      nextQuestion(g, ctx.now);
      return;
    }
    if (a.type !== "jcGuess") fail(400, "Action inconnue.");
    if (j.stage !== "ask") notNow();
    if (j.guesses[slug] !== undefined) fail(409, "Tu as déjà répondu.");
    const v = Number(a.value);
    if (!Number.isFinite(v) || v < 0 || v > JC_MAX_GUESS) fail(400, "Donne un nombre entre 0 et 9 999 999.");
    j.guesses[slug] = Math.round(v);
    j.responded = [...j.responded, slug];
    if (g.playersPublic.every((p) => j.guesses[p.slug] !== undefined)) closeQuestion(g);
  },
  pending(g) {
    const j = g.justeCompte;
    if (g.phase !== "justeCompte" || !j) return null;
    if (j.stage === "ask") {
      const actors = g.playersPublic.filter((p) => j.guesses[p.slug] === undefined).map((p) => p.slug);
      return { key: `jc:${j.index}:ask`, actors, timeoutMs: JC_ASK_MS };
    }
    return { key: `jc:${j.index}:reveal`, actors: [], timeoutMs: JC_REVEAL_MS };
  },
  onDeadline(g, ctx) {
    const j = g.justeCompte!;
    if (j.stage === "ask") closeQuestion(g);
    else nextQuestion(g, ctx.now);
  },
  auto(g, _slug, _ctx, { bot }) {
    // Un humain absent ne répond pas : il sera le plus loin.
    if (!bot) return null;
    const j = g.justeCompte!;
    return { type: "jcGuess", value: botGuess(j.questions[j.index]) };
  },
  // Le temps de lire la question et de taper un nombre.
  botDelay: () => [4000, 12000],
};
