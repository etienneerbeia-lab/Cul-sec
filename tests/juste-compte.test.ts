import { test } from "node:test";
import assert from "node:assert/strict";
import { launchGame } from "../src/lib/game/engine";
import { viewFor } from "../src/lib/game/view";
import { justeCompteModule, JC_EXACT_GULPS, JC_LOSER_GULPS } from "../src/lib/games/justeCompte";
import { JUSTE_COMPTE_QUESTIONS } from "../src/lib/justecompte/questions";
import type { GameState, Player } from "../src/lib/game/types";

const players: Player[] = ["Ana", "Bob", "Cyd"].map((name) => ({ name, slug: name.toLowerCase() }));

function start(): GameState {
  const g = launchGame(players, 3, "last", ["justeCompte", "justeCompte"]);
  justeCompteModule.start(g, { now: 0, hostSlug: "ana" });
  g.justeCompte!.questions[0] = { id: "t", prompt: "?", kind: "year", answer: 2007 };
  return g;
}

const ctx = { now: 1, hostSlug: "ana" };

test("le plus loin boit, le plus proche gagne", () => {
  const g = start();
  justeCompteModule.act(g, "ana", { type: "jcGuess", value: 2008 }, ctx);
  justeCompteModule.act(g, "bob", { type: "jcGuess", value: 2001 }, ctx);
  justeCompteModule.act(g, "cyd", { type: "jcGuess", value: 2005 }, ctx);
  const r = g.justeCompte!.history[0];
  assert.deepEqual(r.winners, ["ana"]);
  assert.deepEqual(r.losers, ["bob"]);
  assert.equal(g.playersPublic.find((p) => p.slug === "bob")!.gulpsTotal, JC_LOSER_GULPS);
  assert.equal(g.justeCompte!.stage, "reveal");
});

test("pile : le plus loin boit double ; pas de réponse = le plus loin", () => {
  const g = start();
  justeCompteModule.act(g, "ana", { type: "jcGuess", value: 2007 }, ctx);
  justeCompteModule.act(g, "bob", { type: "jcGuess", value: 1990 }, ctx);
  justeCompteModule.onDeadline!(g, ctx);
  const r = g.justeCompte!.history[0];
  assert.deepEqual(r.exact, ["ana"]);
  assert.deepEqual(r.losers, ["cyd"]);
  assert.equal(r.gulps, JC_EXACT_GULPS);
});

test("égalité parfaite : personne ne boit", () => {
  const g = start();
  for (const p of players) justeCompteModule.act(g, p.slug, { type: "jcGuess", value: 2000 }, ctx);
  assert.deepEqual(g.justeCompte!.history[0].losers, []);
  assert.equal(g.drinks?.length ?? 0, 0);
});

test("pendant la question, ni la réponse ni les nombres des autres ne sortent", () => {
  const g = start();
  justeCompteModule.act(g, "bob", { type: "jcGuess", value: 1999 }, ctx);
  const v = viewFor(g, "ana").game.justeCompte!;
  assert.equal(v.questions[0].answer, undefined);
  assert.deepEqual(v.guesses, {});
  assert.deepEqual(v.responded, ["bob"]);
  assert.deepEqual(viewFor(g, "bob").game.justeCompte!.guesses, { bob: 1999 });
});

test("questions : ids uniques, réponses entières", () => {
  const ids = new Set(JUSTE_COMPTE_QUESTIONS.map((q) => q.id));
  assert.equal(ids.size, JUSTE_COMPTE_QUESTIONS.length);
  for (const q of JUSTE_COMPTE_QUESTIONS) assert.ok(Number.isInteger(q.answer) && q.answer >= 0, q.id);
});
