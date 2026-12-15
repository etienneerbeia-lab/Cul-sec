import { test } from "node:test";
import assert from "node:assert/strict";
import { launchGame } from "../src/lib/game/engine";
import { performAction, tick } from "../src/lib/game/room";
import { viewFor } from "../src/lib/game/view";
import { BOMB_GULPS, BOMB_MAX_MS, BOMB_MIN_MS, normalizeAnswer } from "../src/lib/games/bomb";
import { makeBots } from "../src/lib/bots/names";
import type { Room } from "../src/lib/store";
import type { Player } from "../src/lib/game/types";
import { withSeed } from "./helpers/rng";

function setup(bots: number) {
  const host: Player = { name: "Hote", slug: "hote" };
  const ana: Player = { name: "Ana", slug: "ana" };
  const players = [host, ana, ...makeBots(bots, [host, ana])];
  const room: Room = { code: "BOMB", hostSlug: host.slug, players, game: launchGame(players, 3, "last", ["bomb", "bomb"]), createdAt: 0 };
  return room;
}

test("normalizeAnswer ignore casse, accents et ponctuation", () => {
  assert.equal(normalizeAnswer("Lèffe !"), normalizeAnswer("leffe"));
  assert.equal(normalizeAnswer("  "), "");
});

test("Bombe : on passe avec une réponse, doublons refusés, explosion à l'heure secrète", () => {
  withSeed(42, () => {
    const room = setup(0);
    const now = 1_000_000;
    const seen = { hote: now, ana: now };
    performAction(room, "hote", { type: "confirmIntro" }, now, seen);
    const g = room.game;
    assert.equal(g.phase, "bomb");
    const b = g.bomb!;
    const fuse = b.explodeAt - now;
    assert.ok(fuse >= BOMB_MIN_MS && fuse <= BOMB_MAX_MS);
    // Le minuteur est invisible pour les joueurs.
    const v = viewFor(g, "ana").game;
    assert.equal(v.bomb!.explodeAt, 0);
    assert.equal(v.timer, undefined);

    const first = b.holder;
    const other = first === "hote" ? "ana" : "hote";
    assert.throws(() => performAction(room, other, { type: "bombPass", text: "Leffe" }, now + 1000, seen));
    assert.throws(() => performAction(room, first, { type: "bombPass", text: "   " }, now + 1000, seen));
    performAction(room, first, { type: "bombPass", text: "Leffe" }, now + 1000, seen);
    assert.equal(g.bomb!.holder, other);
    assert.throws(() => performAction(room, other, { type: "bombPass", text: "LÈFFE" }, now + 2000, seen), /Déjà dit/);
    performAction(room, other, { type: "bombPass", text: "Chimay" }, now + 2000, seen);
    assert.equal(g.bomb!.holder, first);
    // Le délai d'attente tombe pile sur l'explosion, même après des passes.
    assert.equal(g.timer!.deadlineAt, b.explodeAt);

    tick(room, b.explodeAt - 1, { hote: b.explodeAt - 1, ana: b.explodeAt - 1 });
    assert.equal(g.phase, "bomb");
    tick(room, b.explodeAt, { hote: b.explodeAt, ana: b.explodeAt });
    assert.equal(g.phase, "showdown");
    assert.equal(g.bomb!.explodedOn, first);
    assert.deepEqual(g.drinks, [{ slug: first, name: first === "hote" ? "Hote" : "Ana", n: BOMB_GULPS, why: "La bombe lui a explosé dans les mains" }]);
    // Après l'explosion, on peut voir combien de temps elle a tenu.
    assert.equal(viewFor(g, "ana").game.bomb!.explodeAt, b.explodeAt);
  });
});

test("Bombe : une passe envoyée après l'heure fait exploser la bombe", () => {
  withSeed(7, () => {
    const room = setup(0);
    const now = 1_000_000;
    performAction(room, "hote", { type: "confirmIntro" }, now, { hote: now, ana: now });
    const b = room.game.bomb!;
    const late = b.explodeAt + 10;
    performAction(room, b.holder, { type: "bombPass", text: "Heineken" }, late, { hote: late, ana: late });
    assert.equal(room.game.phase, "showdown");
    assert.equal(room.game.bomb!.answers.length, 0);
  });
});

test("Bombe : les bots répondent et se passent la bombe", () => {
  withSeed(3, () => {
    const room = setup(3);
    let now = 1_000_000;
    performAction(room, "hote", { type: "confirmIntro" }, now, { hote: now, ana: now });
    const b = room.game.bomb!;
    // Les humains passent dès qu'ils l'ont ; les bots jouent seuls.
    let k = 0;
    while (room.game.phase === "bomb" && now < b.explodeAt + 1000) {
      const g = room.game;
      if (g.bomb!.holder === "hote" || g.bomb!.holder === "ana")
        performAction(room, g.bomb!.holder, { type: "bombPass", text: `Réponse ${k++}` }, now, { hote: now, ana: now });
      else tick(room, now, { hote: now, ana: now });
      now += 500;
    }
    assert.equal(room.game.phase, "showdown");
    const said = room.game.bomb!.answers.map((a) => normalizeAnswer(a.text));
    assert.equal(new Set(said).size, said.length);
    assert.ok(room.game.bomb!.answers.some((a) => !["hote", "ana"].includes(a.slug)));
  });
});
