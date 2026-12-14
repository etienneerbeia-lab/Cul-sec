"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

// Animation #11 : dépouillement des votes. Jetons qui montent se poser sur
// chaque nom, barres qui se remplissent de haut en bas, puis tampon rouge
// « X boit N ! ». Tout est en CSS (src/app/anim/votes-memes.css) ; ce
// fichier ne calcule que les délais.

// Couleurs des jetons quand le vote est secret (pas celles des joueurs,
// pour ne rien trahir).
export const TOKEN_COLORS = ["var(--color-neon)", "var(--color-violet)", "var(--color-cyan)", "var(--color-beer)", "var(--color-lime)"];

export const delay = (s: number, extra?: Record<string, string>) => ({ "--d": `${s.toFixed(2)}s`, ...extra }) as CSSProperties;

// Joue l'animation seulement si on a vu le résultat tomber : en arrivant
// directement sur le résultat (rechargement), tout est affiché sans effet.
export function useRevealOnce(done: boolean): boolean {
  const [play] = useState(() => !done);
  return play;
}

// Chronologie : jetons un par un, puis une barre par ligne, puis le tampon.
// Bornée pour que le tampon tombe avant le « Tu bois ! » plein écran (2,5 s).
export function voteTimeline(counts: number[]) {
  const total = counts.reduce((a, b) => a + b, 0);
  const tokStep = total ? Math.min(0.28, 0.8 / total) : 0;
  const tokStart = 0.35;
  const barsAt = tokStart + total * tokStep + (total ? 0.25 : 0);
  const rowStep = Math.min(0.25, 0.5 / Math.max(1, counts.length));
  return {
    tok: (k: number) => tokStart + k * tokStep,
    bar: (i: number) => barsAt + i * rowStep,
    stamp: barsAt + counts.length * rowStep + 0.15,
  };
}

// Jeton qui part d'en bas de la liste (rowsBelow lignes plus bas, rowH px
// par ligne) et se pose à sa place.
export function VoteToken({ color, at, k, rowsBelow, rowH }: { color: string; at: number; k: number; rowsBelow: number; rowH: number }) {
  const tx = `${((k * 47) % 60) - 30}px`;
  const ty = `${rowsBelow * rowH + 70}px`;
  return <span aria-hidden="true" className="an-vote-tok" style={delay(at, { "--tx": tx, "--ty": ty, background: color })} />;
}

export function VoteStamp({ children, at, tone, className = "" }: { children: ReactNode; at: number; tone?: "gold"; className?: string }) {
  return (
    <div className={`an-vote-stamp ${className}`} data-tone={tone} style={delay(at)}>
      {children}
    </div>
  );
}

// « Léa », « Léa et Max », « Léa, Max et Sam », « 4 joueurs ».
export function joinNames(names: string[]): string {
  if (names.length > 3) return `${names.length} joueurs`;
  if (names.length < 2) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

export function drinksText(names: string[], n: number): string {
  return `${joinNames(names)} ${names.length > 1 ? "boivent" : "boit"} ${n} !`;
}
