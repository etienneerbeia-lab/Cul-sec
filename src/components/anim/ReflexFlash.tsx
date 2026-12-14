"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const noop = () => () => {};
function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
}

// Flash blanc plein écran au passage au vert, une seule fois au montage.
export function ReflexFlash() {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(<div className="an-rx-flash" aria-hidden />, document.body);
}

// Rayons de la fissure (angle en degrés, longueur en px), fixes : pas de saut au rendu.
const RAYS: [number, number][] = [
  [-80, 230], [-35, 300], [5, 260], [40, 330], [85, 220], [130, 290], [170, 250], [215, 310], [255, 240],
];

function crackPath(x: number, y: number, deg: number, len: number, i: number): string {
  let d = `M${x.toFixed(0)} ${y.toFixed(0)}`;
  const steps = 4;
  for (let s = 1; s <= steps; s++) {
    // Zigzag léger autour de la direction du rayon.
    const a = ((deg + (s % 2 ? 1 : -1) * (8 + ((i * 7 + s * 5) % 9))) * Math.PI) / 180;
    const l = len / steps;
    d += ` l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
  }
  return d;
}

// Vitre fissurée depuis le point du faux départ.
export function ReflexCrack({ x, y }: { x: number; y: number }) {
  return (
    <svg className="an-rx-crack" aria-hidden>
      {RAYS.map(([deg, len], i) => (
        <path key={i} d={crackPath(x, y, deg, len, i)} pathLength={1} style={{ animationDelay: `${(i % 3) * 0.04}s` }} />
      ))}
    </svg>
  );
}
