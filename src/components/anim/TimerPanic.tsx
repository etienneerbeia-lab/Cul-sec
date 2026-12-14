"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

// Monté côté client uniquement (portail vers <body>, le conteneur d'écran
// est transformé et casserait le position: fixed).
const noop = () => () => {};
function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
}

// Dernières secondes d'un chrono : bords rouges qui battent et gros 3, 2, 1.
// La clé change chaque seconde, ce qui relance les deux animations.
export default function TimerPanic({ digit }: { digit: number }) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(
    <>
      <div key={`b${digit}`} className="an-timer-beat" aria-hidden />
      <div key={`c${digit}`} className="an-timer-count" aria-hidden>
        <span>{digit}</span>
      </div>
    </>,
    document.body
  );
}
