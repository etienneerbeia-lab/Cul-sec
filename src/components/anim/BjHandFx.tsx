"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { total } from "@/lib/bjtable/engine";
import { haptic } from "@/lib/haptics";
import type { ArcPlace } from "../casino/table/ArcBlackjackTable";
import { seatSel } from "./ChipFlights";

// Animation #15 : blackjack doré (reflet qui balaie chaque carte puis
// « BLACKJACK ! ») et main sautée (cartes secouées, grisées et penchées,
// tampon « SAUTÉ »). Couche posée sur la table ; les cartes sont lues dans
// le DOM ([data-seat] [data-hand-box] > .cc) au moment de l'effet.

export type BjFxKind = "bj" | "21" | "bust";

export interface BjFx {
  key: string; // une main dans un état donné : l'effet ne part qu'une fois
  slug: string;
  idx: number; // rang de la boîte de main dans le siège
  me: boolean;
  kind: BjFxKind;
  label: string;
}

// Les cartes finissent d'arriver (glissade + retournement) avant l'effet.
const SETTLE_MS = 650;
const BJ_MS = 2600;
const BUST_MS = 3000;

// Mains affichées à la table dans un état remarquable. Pour les autres
// joueurs, seule la main montrée (shownHand) est dans le DOM.
export function bjFxOf(p: ArcPlace | null, me: boolean, lost: (bet: number) => string): BjFx[] {
  if (!p) return [];
  const hands = me ? p.hands : p.shownHand ? [p.shownHand] : [];
  const out: BjFx[] = [];
  hands.forEach((h, idx) => {
    if (!h.cards.length) return;
    const v = total(h.cards);
    const kind: BjFxKind | null = h.bust || v > 21 ? "bust" : h.natural ? "bj" : v === 21 ? "21" : null;
    if (!kind) return;
    const label = kind === "bust" ? `SAUTÉ · ${lost(h.bet)}` : kind === "bj" ? "BLACKJACK !" : "";
    out.push({ key: `${p.slug}:${h.id}:${kind}:${h.cards.join("")}`, slug: p.slug, idx, me, kind, label });
  });
  return out;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Item {
  id: number;
  fx: BjFx;
  cards: Box[];
  all: Box; // englobe les cartes
  rw: number; // largeur du conteneur
}

// Petite inclinaison stable par carte (la même à chaque affichage).
function tilt(key: string, i: number): number {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const r = (((h >>> 0) + i * 7919) % 11) - 5;
  return r === 0 ? (i % 2 ? 3 : -3) : r;
}

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function BjHandFx({ rootRef, hands }: { rootRef: RefObject<HTMLElement | null>; hands: BjFx[] }) {
  const [items, setItems] = useState<Item[]>([]);
  // Effets déjà joués (jamais rejoués) et effets en place (à défaire).
  const fired = useRef(new Set<string>());
  const live = useRef(new Map<string, () => void>());
  const mounted = useRef(false);
  const seq = useRef(0);
  const sig = hands.map((h) => `${h.key}#${h.idx}`).join("|");
  const latest = useRef(hands);
  useEffect(() => {
    latest.current = hands;
  });

  useEffect(() => {
    const now = latest.current;
    const keys = new Set(now.map((h) => h.key));
    for (const [k, undo] of live.current) {
      if (keys.has(k)) continue;
      undo();
      live.current.delete(k);
    }
    const first = !mounted.current;
    mounted.current = true;

    const cardsOf = (fx: BjFx): HTMLElement[] => {
      const root = rootRef.current;
      if (!root) return [];
      let box: Element | undefined;
      try {
        box = root.querySelectorAll(seatSel(fx.slug, "[data-hand-box]"))[fx.idx];
      } catch {
        return [];
      }
      return box ? Array.from(box.children).filter((c): c is HTMLElement => c instanceof HTMLElement && c.classList.contains("cc")) : [];
    };

    // Main sautée : secousse, puis grise, tombe et penche (reste ainsi).
    const sink = (fx: BjFx, cards: HTMLElement[], instant: boolean) =>
      cards.map((el, i) => {
        const end = { transform: `translateY(4px) rotate(${tilt(fx.key, i)}deg)`, filter: "grayscale(1) brightness(0.65)" };
        if (instant) return el.animate([end, end], { duration: 1, fill: "forwards" });
        return el.animate(
          [
            { transform: "none", filter: "none", offset: 0 },
            { transform: "translateX(-4px) rotate(-2deg)", offset: 0.08 },
            { transform: "translateX(4px) rotate(2deg)", offset: 0.17 },
            { transform: "translateX(-3px) rotate(-1deg)", offset: 0.26 },
            { transform: "translateX(2px)", offset: 0.35 },
            { transform: "none", filter: "none", offset: 0.45 },
            { ...end, offset: 1 },
          ],
          { duration: 900, easing: "ease-out", fill: "forwards" },
        );
      });

    for (const fx of now) {
      if (live.current.has(fx.key)) continue;
      // Écran (re)monté, ou main déjà vue : état final sans animation.
      const silent = first || fired.current.has(fx.key);
      fired.current.add(fx.key);
      if (silent) {
        const anims = fx.kind === "bust" ? sink(fx, cardsOf(fx), true) : [];
        live.current.set(fx.key, () => anims.forEach((a) => a.cancel()));
        continue;
      }
      let anims: Animation[] = [];
      let id = 0;
      let done = 0;
      const start = window.setTimeout(() => {
        const root = rootRef.current;
        const els = cardsOf(fx);
        if (!root || !els.length) return;
        const rb = root.getBoundingClientRect();
        const cards = els.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - rb.left, y: r.top - rb.top, w: r.width, h: r.height };
        });
        const x0 = Math.min(...cards.map((c) => c.x));
        const y0 = Math.min(...cards.map((c) => c.y));
        const all = { x: x0, y: y0, w: Math.max(...cards.map((c) => c.x + c.w)) - x0, h: Math.max(...cards.map((c) => c.y + c.h)) - y0 };
        if (fx.kind === "bust") anims = sink(fx, els, reduced());
        if (fx.me) haptic(fx.kind === "bust" ? "warn" : "success");
        id = ++seq.current;
        setItems((list) => [...list.slice(-11), { id, fx, cards, all, rw: root.clientWidth }]);
        done = window.setTimeout(() => setItems((list) => list.filter((it) => it.id !== id)), fx.kind === "bust" ? BUST_MS : BJ_MS);
      }, SETTLE_MS);
      live.current.set(fx.key, () => {
        clearTimeout(start);
        clearTimeout(done);
        anims.forEach((a) => a.cancel());
        setItems((list) => list.filter((it) => it.id !== id));
      });
    }
  }, [sig, rootRef]);

  // Démontage : on défait tout.
  useEffect(() => {
    const map = live.current;
    return () => {
      map.forEach((undo) => undo());
      map.clear();
    };
  }, []);

  if (!items.length) return null;
  return (
    <div className="an-bj-layer" aria-hidden>
      {items.map(({ id, fx, cards, all, rw }) => {
        const cx = all.x + all.w / 2;
        // Étiquette centrée sur la main, sans sortir de la table.
        const half = fx.me ? 80 : fx.kind === "bust" ? 42 : 48;
        const lx = rw > 0 ? Math.max(half, Math.min(rw - half, cx)) : cx;
        return (
          <div key={id}>
            {fx.kind !== "bust" &&
              cards.map((c, i) => (
                <span
                  key={i}
                  className={`an-bj-shine ${fx.kind === "21" ? "an-bj-shine-soft" : ""}`}
                  style={{ left: c.x, top: c.y, width: c.w, height: c.h, "--d": `${i * 150}ms` } as CSSProperties}
                />
              ))}
            {fx.kind === "bj" && (
              <span
                className={`an-bj-title font-display ${fx.me ? "an-bj-big" : ""}`}
                style={{ left: lx, top: all.y + all.h * 0.42, "--d": `${cards.length * 150 + 250}ms` } as CSSProperties}
              >
                {fx.label}
              </span>
            )}
            {fx.kind === "bust" && (
              <span className={`an-bj-stamp font-display ${fx.me ? "an-bj-big" : ""}`} style={{ left: lx, top: all.y + all.h * 0.55 }}>
                {fx.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
