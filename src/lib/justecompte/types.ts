// Juste compte : une question dont la réponse est un nombre. Tout le monde
// répond en même temps ; le plus proche gagne, le plus loin boit.

// "year" : une année (écart affiché en ans) ; "qty" : une quantité.
export type JusteCompteKind = "year" | "qty";

export interface JusteCompteQuestion {
  id: string;
  prompt: string;
  kind: JusteCompteKind;
  // Unité affichée après le nombre (« m », « km »…), absente pour les années
  // et les nombres sans unité.
  unit?: string;
  // Caché aux clients tant que la question est posée (voir lib/game/view.ts).
  answer?: number;
}

export interface JusteCompteResult {
  answer: number;
  // slug -> réponse ; null = pas répondu à temps.
  guesses: Record<string, number | null>;
  // Les plus proches (égalité : tous), les plus loin (égalité : tous).
  winners: string[];
  losers: string[];
  // Ceux qui sont tombés pile sur la réponse.
  exact: string[];
  // Gorgées bues par chaque perdant.
  gulps: number;
}

export interface JusteCompteState {
  questions: JusteCompteQuestion[];
  index: number;
  stage: "ask" | "reveal";
  askedAt: number;
  // Réponses à la question en cours. Pendant la question, chacun ne reçoit
  // que la sienne.
  guesses: Record<string, number>;
  // Qui a déjà répondu (public, sans le nombre).
  responded: string[];
  history: JusteCompteResult[];
}
