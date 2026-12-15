// Contenu des jeux (Culture G, « Tu préfères », « Qui de nous »,
// Undercover) : ids uniques, pas de doublon, QCM bien formés. Et la
// mémoire d'une soirée à l'autre (history.ts, preferUnseen).
import { test } from "node:test";
import assert from "node:assert/strict";
import { GENERAL_QUESTIONS } from "../src/lib/quiz/general";
import { QUIZ_QUESTIONS } from "../src/lib/quiz/questions";
import { VOTE_QUESTIONS, VOTE_QUESTIONS_ADULT } from "../src/lib/vote/questions";
import { WHO_OF_US, WHO_OF_US_ADULT } from "../src/lib/vote/whoOfUs";
import { WORD_PAIRS, WORD_PAIRS_ADULT } from "../src/lib/undercover/words";
import { cleanHistory, mergeHistories } from "../src/lib/history";
import { pickFresh, preferUnseen } from "../src/lib/game/module";
import type { GameState } from "../src/lib/game/types";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

function dupes(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const x of list) {
    if (seen.has(x)) out.push(x);
    seen.add(x);
  }
  return out;
}

test("ids uniques sur tout le contenu", () => {
  const ids = [
    ...GENERAL_QUESTIONS,
    ...QUIZ_QUESTIONS,
    ...VOTE_QUESTIONS,
    ...VOTE_QUESTIONS_ADULT,
    ...WHO_OF_US,
    ...WHO_OF_US_ADULT,
    ...WORD_PAIRS,
    ...WORD_PAIRS_ADULT,
  ].map((x) => x.id);
  assert.deepEqual(dupes(ids), []);
  for (const id of ids) assert.match(id, /^[a-z0-9-]{1,40}$/);
});

test("pas deux fois la même question", () => {
  assert.deepEqual(dupes(GENERAL_QUESTIONS.map((q) => norm(q.prompt))), []);
  assert.deepEqual(dupes([...VOTE_QUESTIONS, ...VOTE_QUESTIONS_ADULT].map((q) => norm(q.promptA + q.promptB))), []);
  assert.deepEqual(dupes([...WHO_OF_US, ...WHO_OF_US_ADULT].map((q) => norm(q.prompt))), []);
  assert.deepEqual(dupes([...WORD_PAIRS, ...WORD_PAIRS_ADULT].map((p) => [norm(p.word), norm(p.closeWord)].sort().join("/"))), []);
});

test("QCM de Culture G bien formés", () => {
  for (const q of GENERAL_QUESTIONS) {
    const choices = [q.answer, ...q.wrong].map(norm);
    assert.equal(q.wrong.length, 3, q.id);
    assert.deepEqual(dupes(choices), [], `${q.id} : choix en double`);
    assert.ok([1, 2, 3].includes(q.difficulty), q.id);
    assert.ok(q.prompt.trim().endsWith("?") || q.prompt.trim().endsWith("…"), `${q.id} : ponctuation`);
  }
});

test("dilemmes et « Qui de nous » non vides", () => {
  for (const q of [...VOTE_QUESTIONS, ...VOTE_QUESTIONS_ADULT]) {
    assert.ok(q.promptA.trim() && q.promptB.trim(), q.id);
    assert.notEqual(norm(q.promptA), norm(q.promptB), q.id);
  }
  for (const q of [...WHO_OF_US, ...WHO_OF_US_ADULT]) assert.match(q.prompt, /^Qui de nous .+ \?$/, q.id);
});

test("historique : nettoyage et fusion par récence", () => {
  assert.deepEqual(cleanHistory(["a-1", "custom-ff", 3, "<x>", "a-1", "b-2"]), ["a-1", "b-2"]);
  assert.deepEqual(cleanHistory("nope"), []);
  // a vu récemment par le joueur 2 : il passe après b et c.
  const merged = mergeHistories([["a", "b", "c"], ["c", "b", "a"]], ["z"]);
  assert.equal(merged[merged.length - 1], "z");
  assert.ok(merged.indexOf("b") < merged.indexOf("a"));
});

test("pioche : l'inédit d'abord, puis le plus ancien", () => {
  const list = Array.from({ length: 9 }, (_, i) => ({ id: `t-${i}` }));
  const g = { seenBefore: list.slice(0, 8).map((x) => x.id) } as GameState;
  assert.deepEqual(preferUnseen(g, list).map((x) => x.id), ["t-8"]);
  // Tout vu : on garde le tiers le plus ancien.
  const all = { seenBefore: list.map((x) => x.id) } as GameState;
  assert.deepEqual(preferUnseen(all, list).map((x) => x.id), ["t-0", "t-1", "t-2"]);
  // pickFresh ne repose jamais une question de la soirée avant d'avoir tout vu.
  const night = { seenBefore: list.map((x) => x.id), usedQuestionIds: [] } as unknown as GameState;
  const drawn = new Set<string>();
  for (let i = 0; i < 9; i++) drawn.add(pickFresh(night, list).id);
  assert.equal(drawn.size, 9);
});
