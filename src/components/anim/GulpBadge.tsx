"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { PictoPint } from "../neon/Pictos";

// Mousse qui déborde : décalages fixes (pas de hasard au rendu).
const FOAM = [
  [-26, -14],
  [-14, 22],
  [-4, -20],
  [8, 26],
  [18, -12],
  [26, 16],
  [-30, 8],
  [12, 34],
];

// Badge de gorgées de l'en-tête. Le chiffre ne monte qu'à l'annonce
// « Tu bois » (`pop`, id partagé avec le toast) : le badge bondit, les
// chiffres défilent comme un compteur kilométrique, la mousse déborde et
// un « +N » s'envole. Une baisse (nouvelle partie) s'affiche tout de suite.
export default function GulpBadge({ value, pop }: { value: number; pop: { n: number; id: number } | null }) {
  const [shown, setShown] = useState(value);
  const [seen, setSeen] = useState(pop?.id ?? null);
  const [roll, setRoll] = useState<{ from: number; to: number; n: number; id: number } | null>(null);

  // Ajustement pendant le rendu (pas d'effet) : nouvelle annonce ou baisse.
  if (pop && pop.id !== seen) {
    setSeen(pop.id);
    setRoll({ from: shown, to: value, n: pop.n, id: pop.id });
    setShown(value);
  } else if (value < shown) {
    setShown(value);
    setRoll(null);
  }

  // Filet de sécurité : une hausse jamais annoncée finit par s'afficher.
  useEffect(() => {
    if (value <= shown) return;
    const t = setTimeout(() => setShown(value), 4500);
    return () => clearTimeout(t);
  }, [value, shown]);

  const reel = roll && roll.to > roll.from && roll.to === shown ? steps(roll.from, roll.to) : null;

  return (
    <div
      key={roll?.id}
      className={`cs-gulp an-count ${shown === 0 ? "cs-gulp-zero" : ""} ${roll ? "an-count-pop" : ""}`}
      aria-label="Mes gorgées"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && e.animationName === "an-count-life") setRoll(null);
      }}
    >
      <PictoPint />{" "}
      {reel ? (
        <span className="an-count-odo" aria-label={String(shown)}>
          <span className="an-count-reel" style={{ "--an-steps": reel.length - 1 } as CSSProperties}>
            {reel.map((v) => (
              <span key={v}>{v}</span>
            ))}
          </span>
        </span>
      ) : (
        <span className="tabular-nums">{shown}</span>
      )}
      {roll && (
        <span className="an-count-fx" aria-hidden="true">
          {FOAM.map(([x, y], i) => (
            <span
              key={i}
              className="an-count-foam"
              style={{ "--x": `${x}px`, "--y": `${y}px`, "--dl": `${0.1 + i * 0.05}s` } as CSSProperties}
            />
          ))}
          <span className="an-count-plus">+{roll.n}</span>
        </span>
      )}
    </div>
  );
}

// Chiffres intermédiaires du défilement (au plus 6 crans, sinon départ → arrivée).
function steps(from: number, to: number): number[] {
  if (to - from > 5) return [from, to];
  const out: number[] = [];
  for (let v = from; v <= to; v++) out.push(v);
  return out;
}
