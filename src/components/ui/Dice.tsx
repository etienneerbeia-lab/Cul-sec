import type { CSSProperties } from "react";

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

// Placement des 6 faces sur le cube, et rotation du cube qui amène la
// valeur voulue face à nous.
const FACES: [number, string][] = [
  [1, ""],
  [6, "rotateY(180deg)"],
  [3, "rotateY(90deg)"],
  [4, "rotateY(-90deg)"],
  [5, "rotateX(90deg)"],
  [2, "rotateX(-90deg)"],
];
const ORIENT: Record<number, [number, number]> = {
  1: [0, 0],
  2: [90, 0],
  3: [0, -90],
  4: [0, 90],
  5: [-90, 0],
  6: [0, 180],
};

function Face({ value, red, transform }: { value: number; red: boolean; transform?: string }) {
  const pips = PIPS[value] ?? [];
  return (
    <span className="an-dice-face" data-red={red && (value === 1 || value === 4) ? true : undefined} style={{ transform }}>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} data-on={pips.includes(i) ? true : undefined} />
      ))}
    </span>
  );
}

// Dé à points. Sans `rollKey`, simple face plate (vignettes). Avec, c'est
// un vrai cube 3D : à chaque nouveau `rollKey`, il tombe, rebondit et
// roule avant de se poser sur sa valeur (animation CSS au remontage).
// `still` : dé conservé de ce lancer, il ne roule pas (par défaut : `held`).
// `held` : dé mis de côté, soulevé avec un contour néon.
export function Die({
  value,
  size = 64,
  held = false,
  still,
  rollKey,
  delay = 0,
  duration = 1.1,
  onClick,
  red = false,
}: {
  value: number;
  size?: number;
  held?: boolean;
  still?: boolean;
  rollKey?: string | number;
  delay?: number;
  duration?: number;
  onClick?: () => void;
  red?: boolean;
}) {
  const stillDie = still ?? held;
  const [rx, ry] = ORIENT[value] ?? [0, 0];
  const vars = {
    "--s": `${size}px`,
    "--d": `${duration}s`,
    "--delay": `${delay}s`,
    "--rx": `${rx}deg`,
    "--ry": `${ry}deg`,
    width: size,
    height: size,
  } as CSSProperties;

  const body = (
    <span className="an-dice-slot" data-held={held || undefined} style={vars}>
      {rollKey === undefined ? (
        <Face value={value} red={red} />
      ) : (
        <span key={stillDie ? "still" : rollKey} className={`an-dice-stage${stillDie ? "" : " an-dice-roll"}`}>
          <span className="an-dice-shadow" />
          <span className="an-dice-drop">
            <span className="an-dice-cube">
              {FACES.map(([v, tr]) => (
                <Face key={v} value={v} red={red} transform={`${tr} translateZ(${size / 2}px)`} />
              ))}
            </span>
          </span>
        </span>
      )}
    </span>
  );
  if (!onClick) return body;
  return (
    <button type="button" onClick={onClick} className="relative transition active:scale-90" aria-pressed={held} aria-label={`Dé ${value}`}>
      {body}
      {held && (
        <span className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 -translate-y-3 rounded-full bg-neon px-2 py-0.5 text-[0.65rem] font-black uppercase text-white">
          gardé
        </span>
      )}
    </button>
  );
}
