import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeWord, scoreSynchro } from "../src/lib/synchro/engine";

test("Synchro : casse, accents, articles et pluriels ne comptent pas", () => {
  assert.equal(normalizeWord("Les Fraises"), normalizeWord("fraise"));
  assert.equal(normalizeWord("L'Éléphant"), normalizeWord("elephant"));
  assert.equal(normalizeWord("Spider-Man"), normalizeWord("spiderman"));
  assert.equal(normalizeWord("Bœuf"), normalizeWord("boeuf"));
  assert.notEqual(normalizeWord("Cerise"), normalizeWord("Fraise"));
  assert.equal(normalizeWord("   "), "");
});

test("Synchro : la minorité et les muets boivent", () => {
  const r = scoreSynchro("Un fruit rouge", ["a", "b", "c", "d"], { a: "Fraise", b: "fraises", c: "Cerise", d: "la fraise" });
  assert.deepEqual(r.majority, ["a", "b", "d"]);
  assert.deepEqual(r.outsiders, ["c"]);
  assert.equal(r.groups[0].label, "Fraise");
  const blank = scoreSynchro("x", ["a", "b", "c"], { a: "Chat", b: "chat" });
  assert.deepEqual(blank.outsiders, ["c"]);
  assert.equal(blank.words.c, "");
});

test("Synchro : égalité en tête = tout le monde sauvé ; aucun doublon = tout le monde boit", () => {
  const tie = scoreSynchro("x", ["a", "b", "c", "d"], { a: "Chat", b: "chat", c: "Chien", d: "chien" });
  assert.equal(tie.noSync, false);
  assert.deepEqual(tie.outsiders, []);
  const none = scoreSynchro("x", ["a", "b", "c"], { a: "Chat", b: "Chien", c: "" });
  assert.equal(none.noSync, true);
  assert.deepEqual(none.outsiders, ["a", "b", "c"]);
});
