"use client";

import { delay } from "./VoteReveal";

// Animation #14 : Légende d'or et tomate (Mèmes). La carte dorée et le
// tremblement sont des classes CSS (src/app/anim/votes-memes.css) ; ici la
// tomate qui tombe et la tache qu'elle laisse. Repères en secondes, avant
// le « Tu bois ! » plein écran (2,5 s).
export const MEME_TIMING = { gold: 0.8, stamp: 1.0, splat: 1.75 };

// Vol de la tomate : touche la carte à « at » (90 % de ses 0,5 s).
export function MemeTomato({ at }: { at: number }) {
  return <span aria-hidden="true" className="an-meme-tomato" style={delay(at - 0.45)} />;
}

// Tache rouge avec coulures, posée derrière le texte de la carte.
export function MemeSplat({ at }: { at: number }) {
  return <span aria-hidden="true" className="an-meme-splat" style={delay(at)} />;
}
