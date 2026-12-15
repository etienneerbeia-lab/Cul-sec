import { moduleFor } from "./engine";
import type { Card, GameState } from "./types";

export interface PlayerView {
  game: GameState;
  myHand: Card[] | null;
  myVoteChoice: string | null;
  myUndercoverWord: string | null;
}

// Ce qu'un joueur a le droit de voir de la partie : on retire tout ce qui
// est secret (mains des autres, cartes à venir, réponses, votes en cours,
// identité de l'imposteur, sabot du blackjack, planning des bots).
export function viewFor(game: GameState, slug: string | null): PlayerView {
  // Univers casino : chaque jeu masque lui-même ses secrets (deck, sabot,
  // cartes des autres). Par défaut, rien d'autre que le planning des bots
  // ne sort ; un jeu sans `redact` ne doit donc rien stocker de secret.
  if (game.universe === "casino") {
    let g: GameState = { ...game, botPlan: undefined, customQuestions: undefined, seenBefore: undefined, hands: undefined };
    const mod = moduleFor(game);
    if (mod?.redact && game.phase !== "lobby") g = mod.redact(g, slug);
    return { game: g, myHand: null, myVoteChoice: null, myUndercoverWord: null };
  }
  let g: GameState = { ...game, hands: undefined, botPlan: undefined, customQuestions: undefined, seenBefore: undefined };
  let myHand: Card[] | null = null;
  let myVoteChoice: string | null = null;
  let myUndercoverWord: string | null = null;

  if (slug && game.hands?.[slug] && ["betting", "showdown"].includes(game.phase) && game.roundTypeId !== "duel") {
    myHand = game.hands[slug];
  }

  // Cartes communes : seulement celles déjà retournées.
  if (g.community) g = { ...g, community: g.community.slice(0, g.communityRevealed ?? 0) };


  if (g.vote) {
    if (slug) myVoteChoice = g.vote.votes[slug] ?? null;
    g = { ...g, vote: { ...g.vote, votes: {} } };
  }

  if (g.meme && g.phase === "memeCaption") g = { ...g, meme: { ...g.meme, captions: {} } };
  if (g.meme && g.phase === "memeVote") g = { ...g, meme: { ...g.meme, votes: {} } };

  // Synchro : pendant l'écriture, chacun ne reçoit que son propre mot.
  if (g.synchro?.stage === "write") {
    const mine = slug ? g.synchro.words[slug] : undefined;
    g = { ...g, synchro: { ...g.synchro, words: mine !== undefined && slug ? { [slug]: mine } : {} } };
  }

  if (g.undercover) {
    const u = g.undercover;
    if (slug) {
      myUndercoverWord =
        slug === u.impostorSlug ? (u.isMisterWhite ? null : (u.impostorWord ?? null)) : (u.secretWord ?? null);
    }
    g = { ...g, undercover: { ...u, secretWord: undefined, impostorSlug: undefined, impostorWord: undefined, votes: {} } };
  }

  // Bombe : l'heure de l'explosion reste secrète, et le délai d'attente
  // (qui tombe dessus) aussi.
  if (g.bomb && g.phase === "bomb") g = { ...g, timer: undefined, bomb: { ...g.bomb, explodeAt: 0 } };
  if (g.highlow) g = { ...g, highlow: { ...g.highlow, deck: [] } };
  if (g.duel) g = { ...g, duel: { ...g.duel, deck: [] } };
  if (g.qcm && g.qcm.stage === "ask") {
    const q = g.qcm;
    // Pendant la question : ni la bonne réponse, ni ce qu'ont choisi les
    // autres (seulement qui a déjà répondu).
    const answers: Record<string, null> = {};
    Object.keys(q.answers).forEach((s) => (answers[s] = null));
    g = {
      ...g,
      qcm: {
        ...q,
        questions: q.questions.map((qq, i) => (i >= q.index ? { ...qq, answerIdx: undefined } : qq)),
        answers: slug && q.answers[slug] ? { ...answers, [slug]: q.answers[slug] } : answers,
      },
    };
  } else if (g.qcm) {
    g = { ...g, qcm: { ...g.qcm, questions: g.qcm.questions.map((qq, i) => (i > g.qcm!.index ? { ...qq, answerIdx: undefined } : qq)) } };
  }

  if (g.justeCompte) {
    const j = g.justeCompte;
    // Pendant la question : ni la réponse, ni les nombres des autres.
    const asking = j.stage === "ask";
    g = {
      ...g,
      justeCompte: {
        ...j,
        questions: j.questions.map((q, i) => (i > j.index || (asking && i === j.index) ? { ...q, answer: undefined } : q)),
        guesses: asking ? (slug && j.guesses[slug] !== undefined ? { [slug]: j.guesses[slug] } : {}) : j.guesses,
      },
    };
  }

  if (g.blackjack) {
    g = { ...g, blackjack: { ...g.blackjack, deck: [], dealer: { ...g.blackjack.dealer, hiddenCard: null } } };
  }

  return { game: g, myHand, myVoteChoice, myUndercoverWord };
}
