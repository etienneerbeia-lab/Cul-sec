"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ChipStack } from "../casino/Chips";

// Animation #5 : jetons qui glissent d'un siège vers le pot (mise), puis du
// pot vers le gagnant (gain). Une couche décorative posée sur la table ;
// les positions sont lues dans le DOM (data-seat, data-pot...) au moment du
// lancer, relativement au conteneur.

export type ChipPoint = { x: number; y: number };
// Point fixe, ou sélecteurs CSS essayés dans l'ordre (le premier élément
// visible gagne).
export type ChipTarget = ChipPoint | string | string[];

interface Flight {
  id: number;
  a: ChipPoint;
  b: ChipPoint;
  amount: number;
  delay: number;
  plus?: string;
  w: number; // largeur du conteneur (pour garder le « +N » dans l'écran)
}

export const CHIP_FLY_MS = 650;
const PLUS_MS = 1100;

// Sélecteur d'attribut sûr pour un slug.
export const seatSel = (slug: string, inner = "") => `[data-seat="${slug.replace(/["\\]/g, "\\$&")}"]${inner ? ` ${inner}` : ""}`;

export function useChipFlights<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const set = timers.current;
    return () => set.forEach((id) => clearTimeout(id));
  }, []);

  // Centre d'une cible, relatif au conteneur ; null si introuvable.
  const point = useCallback((t: ChipTarget): ChipPoint | null => {
    if (typeof t === "object" && !Array.isArray(t)) return t;
    const root = ref.current;
    if (!root) return null;
    const box = root.getBoundingClientRect();
    for (const sel of typeof t === "string" ? [t] : t) {
      let el: Element | null = null;
      try {
        el = root.querySelector(sel);
      } catch {
        continue;
      }
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      return {
        x: r.left + r.width / 2 - box.left,
        y: r.top + r.height / 2 - box.top,
      };
    }
    return null;
  }, []);

  // Lance un vol ; faux si une des deux cibles est introuvable.
  const fly = useCallback(
    (from: ChipTarget, to: ChipTarget, amount: number, opts: { delay?: number; plus?: string } = {}) => {
      const a = point(from);
      const b = point(to);
      const w = ref.current?.clientWidth ?? 0;
      if (!a || !b || !(amount > 0)) return false;
      const id = ++seq.current;
      const delay = opts.delay ?? 0;
      setFlights((f) => [...f.slice(-15), { id, a, b, amount, delay, plus: opts.plus, w }]);
      const tid = window.setTimeout(
        () => {
          timers.current.delete(tid);
          setFlights((f) => f.filter((x) => x.id !== id));
        },
        delay + CHIP_FLY_MS + (opts.plus ? PLUS_MS : 0) + 100,
      );
      timers.current.add(tid);
      return true;
    },
    [point],
  );

  const layer = <ChipLayer flights={flights} />;
  return { ref, fly, point, layer };
}

function ChipLayer({ flights }: { flights: Flight[] }) {
  if (!flights.length) return null;
  return (
    <div className="an-chip-layer" aria-hidden>
      {flights.map((f) => {
        const vars = {
          "--x0": `${f.a.x}px`,
          "--y0": `${f.a.y}px`,
          "--x1": `${f.b.x}px`,
          "--y1": `${f.b.y}px`,
          "--d": `${f.delay}ms`,
        } as CSSProperties;
        // « +N » centré sur la cible, sans déborder du conteneur.
        const px = f.w > 0 ? Math.max(30, Math.min(f.w - 30, f.b.x)) : f.b.x;
        return (
          <Fragment key={f.id}>
            <div className="an-chip-fly" style={vars}>
              <div className="an-chip-hop">
                <ChipStack amount={f.amount} scale={0.8} maxColumns={2} maxPerColumn={4} />
              </div>
            </div>
            {f.plus && (
              <div
                className="an-chip-plus"
                style={
                  {
                    "--x1": `${px}px`,
                    "--y1": `${f.b.y - 14}px`,
                    "--d": `${f.delay + CHIP_FLY_MS - 80}ms`,
                  } as CSSProperties
                }
              >
                {f.plus}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}

// Solde qui s'allume en vert (avec un petit rebond) quand `flashKey` prend
// une nouvelle valeur non nulle ; rien au montage.
export function ChipBalance({ children, flashKey, delayMs = 0 }: { children: ReactNode; flashKey: string | number | null; delayMs?: number }) {
  const [initial] = useState(flashKey);
  const on = flashKey !== null && flashKey !== initial;
  return (
    <span key={on ? `f${flashKey}` : "idle"} className={on ? "an-chip-bal" : undefined} style={on ? ({ "--d": `${delayMs}ms` } as CSSProperties) : undefined}>
      {children}
    </span>
  );
}
