"use client";

import type { CSSProperties } from "react";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

// Couleurs néon de la charte (neon, amber, beer, violet, cyan, lime, blanc).
const COLORS = ["#ff3d8b", "#ff9f43", "#ffc94d", "#9b6bff", "#45e3ff", "#9ff27a", "#ffffff"];

// Pseudo-aléatoire déterministe : mêmes confettis à chaque rendu, pas de saut.
function seeded(seed: number) {
  let s = seed;
  return (a: number, b: number) => {
    s = (s * 16807) % 2147483647;
    return a + ((s - 1) / 2147483646) * (b - a);
  };
}

type Piece = { style: CSSProperties; round: boolean };

function makePieces(count: number, seed: number): Piece[] {
  const r = seeded(seed);
  return Array.from({ length: count }, () => ({
    round: r(0, 1) < 0.4,
    style: {
      left: `${r(0, 100).toFixed(1)}%`,
      background: COLORS[Math.floor(r(0, COLORS.length))],
      "--an-final-d": `${r(1.8, 3.2).toFixed(2)}s`,
      "--an-final-w": `${r(0, 1.2).toFixed(2)}s`,
      "--an-final-x": `${r(-40, 40).toFixed(0)}px`,
      "--an-final-r": `${r(360, 900).toFixed(0)}deg`,
    } as CSSProperties,
  }));
}

const PIECES = makePieces(40, 7);
const BUBBLES = (() => {
  const r = seeded(31);
  return Array.from({ length: 7 }, () => ({ left: `${r(5, 95).toFixed(1)}%`, animationDelay: `${r(1.6, 3).toFixed(2)}s` }));
})();

// Monté côté client uniquement (portail vers <body>).
const noop = () => () => {};
function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
}

// Les calques sont portés dans <body> : le conteneur d'écran est transformé
// (animate-enter), ce qui casserait le position: fixed.

// Pluie de confettis, une seule fois au montage.
export function FinalConfetti() {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <div className="an-final-confetti" aria-hidden>
      {PIECES.map((p, i) => (
        <i key={i} className={p.round ? "an-final-cf an-final-cf-round" : "an-final-cf"} style={p.style} />
      ))}
    </div>,
    document.body
  );
}

// Vague de mousse de bière qui monte derrière le contenu, avec quelques bulles.
export function FinalFoam() {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <div className="an-final-foam-layer" aria-hidden>
      <div className="an-final-foam">
        {BUBBLES.map((s, i) => (
          <i key={i} className="an-final-bub" style={s} />
        ))}
      </div>
    </div>,
    document.body
  );
}
