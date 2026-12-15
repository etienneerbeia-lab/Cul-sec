import type { CSSProperties, ReactNode, SVGProps } from "react";

// Pictos « tube néon » : un seul trait arrondi, même épaisseur partout,
// couleur = currentColor. Chaque tracé porte pathLength=1 pour que la classe
// .nx-draw puisse les « allumer » (le trait se dessine) sans calcul de longueur.

type P = SVGProps<SVGSVGElement>;

function Picto({ children, className = "", ...rest }: P & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`nx-ico ${className}`}
      {...rest}
    >
      {children}
    </svg>
  );
}

// Petit point plein (yeux, dés) : un disque, pas un trait, pour rester net.
const Dot = ({ cx, cy, r = 1.1 }: { cx: number; cy: number; r?: number }) => (
  <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />
);

/* ------------------------------------------------------------------ */
/* Mini-jeux                                                          */
/* ------------------------------------------------------------------ */

const SPADE = "M12 3C9 7 4 9.5 4 13.5a3.5 3.5 0 0 0 7 1.5l-1.5 5h5L13 15a3.5 3.5 0 0 0 7-1.5C20 9.5 15 7 12 3z";

const CHIP = (
  <>
    <circle cx="12" cy="12" r="9" pathLength={1} />
    <circle cx="12" cy="12" r="4.5" pathLength={1} />
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3" pathLength={1} />
  </>
);

type Tone = "pink" | "cyan" | "amber" | "green";

const GAMES: Record<string, { tone: Tone; draw: ReactNode }> = {
  // Plus ou Moins : une carte, flèches haut / bas.
  high: {
    tone: "pink",
    draw: (
      <>
        <rect x="2.5" y="4" width="11" height="16" rx="2" pathLength={1} />
        <path d="M17.5 8.5 20 5.5l2.5 3M20 5.5v13M17.5 15.5 20 18.5l2.5-3" pathLength={1} />
      </>
    ),
  },
  holdem: { tone: "cyan", draw: <path d={SPADE} pathLength={1} /> },
  // Bataille : deux épées croisées.
  duel: {
    tone: "amber",
    draw: <path d="M4 4l12 12M4 4h4M4 4v4M20 4 8 16M20 4h-4M20 4v4M14 18l3-3M18 21l3-3M10 18l-3-3M6 21l-3-3" pathLength={1} />,
  },
  // Culture G : l'ampoule de l'idée.
  quiz: {
    tone: "green",
    draw: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.2-1.7 1-2.5A6 6 0 0 0 12 3z" pathLength={1} />,
  },
  // Tu préfères : l'urne.
  vote: {
    tone: "pink",
    draw: <path d="M4 11h16v9H4zM8 11V4h8v7M10 7.5h4" pathLength={1} />,
  },
  // Mèmes : visage hilare.
  meme: {
    tone: "cyan",
    draw: (
      <>
        <circle cx="12" cy="12" r="9" pathLength={1} />
        <path d="M7.5 13.5c1 2.3 2.6 3.5 4.5 3.5s3.5-1.2 4.5-3.5M8 9.5l2 1M16 9.5l-2 1" pathLength={1} />
      </>
    ),
  },
  // Synchro : deux esprits qui se recouvrent.
  synchro: {
    tone: "green",
    draw: (
      <>
        <circle cx="8.5" cy="12" r="6" pathLength={1} />
        <circle cx="15.5" cy="12" r="6" pathLength={1} />
      </>
    ),
  },
  dice: {
    tone: "amber",
    draw: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="3" pathLength={1} />
        <Dot cx={8.5} cy={8.5} />
        <Dot cx={12} cy={12} />
        <Dot cx={15.5} cy={15.5} />
      </>
    ),
  },
  // Undercover : chapeau et lunettes.
  undercover: {
    tone: "green",
    draw: (
      <>
        <path d="M3 11h18M6 11l2-6h8l2 6M10.5 16h3" pathLength={1} />
        <circle cx="8" cy="16" r="2.5" pathLength={1} />
        <circle cx="16" cy="16" r="2.5" pathLength={1} />
      </>
    ),
  },
  blackjack: { tone: "pink", draw: CHIP },
  // Tir à l'arc : la cible et la flèche plantée.
  archery: {
    tone: "cyan",
    draw: (
      <>
        <circle cx="11" cy="13" r="8" pathLength={1} />
        <circle cx="11" cy="13" r="4" pathLength={1} />
        <path d="M11 13 21 3M17 3h4v4" pathLength={1} />
      </>
    ),
  },
  reflex: { tone: "amber", draw: <path d="M13 2 5 14h6l-1 8 8-12h-6l1-8z" pathLength={1} /> },

  // Mode Chill (casino).
  poker: { tone: "cyan", draw: <path d={SPADE} pathLength={1} /> },
  bjtable: { tone: "pink", draw: CHIP },
};

export const TONE_VAR: Record<Tone, string> = {
  pink: "var(--nx-pink)",
  cyan: "var(--nx-cyan)",
  amber: "var(--nx-amber)",
  green: "var(--nx-green)",
};

export function gameTone(id: string): string {
  return TONE_VAR[GAMES[id]?.tone ?? "pink"];
}

// Picto d'un jeu, par son id. Un jeu sans picto dessiné (nouveau jeu pas encore
// illustré) garde son emoji en secours.
export function GameIcon({ id, fallback, className = "", ...rest }: P & { id: string; fallback?: string }) {
  const g = GAMES[id];
  if (!g) {
    return (
      <span className={`nx-ico nx-ico-emoji ${className}`} aria-hidden="true">
        {fallback}
      </span>
    );
  }
  return (
    <Picto className={className} {...rest}>
      {g.draw}
    </Picto>
  );
}

// Style à poser sur un conteneur pour qu'il prenne la couleur du jeu (--t).
export function toneStyle(id: string): CSSProperties {
  return { "--t": gameTone(id) } as CSSProperties;
}

/* ------------------------------------------------------------------ */
/* Pictos d'interface                                                 */
/* ------------------------------------------------------------------ */

const PINT = (
  <>
    <path d="M6 5h11l-1.3 14.2a1.5 1.5 0 0 1-1.5 1.3H8.8a1.5 1.5 0 0 1-1.5-1.3L6 5Z" pathLength={1} />
    <path d="M6.4 9h10.2M17 8h1.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2" pathLength={1} />
  </>
);

// Gorgée : la chope.
export const PictoPint = (p: P) => <Picto {...p}>{PINT}</Picto>;

// Santé : deux chopes qui trinquent.
export const PictoCheers = (p: P) => (
  <Picto {...p}>
    <g transform="translate(-1.5 2) rotate(-14 12 12) scale(.78)">{PINT}</g>
    <g transform="translate(25.5 2) scale(-1 1) rotate(-14 12 12) scale(.78)">{PINT}</g>
    <path d="M12 2.5v2M8.5 3.5l1 1.5M15.5 3.5l-1 1.5" pathLength={1} />
  </Picto>
);

export const PictoTrophy = (p: P) => (
  <Picto {...p}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" pathLength={1} />
    <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4" pathLength={1} />
  </Picto>
);

export const PictoCrown = (p: P) => (
  <Picto {...p}>
    <path d="M4 17 3 7.5l5 4 4-6.5 4 6.5 5-4-1 9.5Z" pathLength={1} />
    <path d="M5 20.5h14" pathLength={1} />
  </Picto>
);

// Médaille numérotée (podium).
export const PictoMedal = ({ rank, ...p }: P & { rank: number }) => (
  <Picto {...p}>
    <path d="M8.5 10.5 6 3h4l2 4.5L14 3h4l-2.5 7.5" pathLength={1} />
    <circle cx="12" cy="15.5" r="5.5" pathLength={1} />
    <text x="12" y="18.2" textAnchor="middle" fontSize="7.5" fontWeight="800" fill="currentColor" stroke="none" fontFamily="inherit">
      {rank}
    </text>
  </Picto>
);

export const PictoBot = (p: P) => (
  <Picto {...p}>
    <rect x="4.5" y="8" width="15" height="11" rx="3.5" pathLength={1} />
    <path d="M12 8V5M2.5 12.5v3M21.5 12.5v3" pathLength={1} />
    <Dot cx={12} cy={4} r={1} />
    <Dot cx={9.5} cy={13} r={1.1} />
    <Dot cx={14.5} cy={13} r={1.1} />
  </Picto>
);

export const PictoMenu = (p: P) => (
  <Picto {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" pathLength={1} />
  </Picto>
);

export const PictoSound = ({ on, ...p }: P & { on: boolean }) => (
  <Picto {...p}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" pathLength={1} />
    {on ? (
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" pathLength={1} />
    ) : (
      <path d="M16 9.5l5 5M21 9.5l-5 5" pathLength={1} />
    )}
  </Picto>
);

// Jeton (solde en mode Chill).
export const PictoCoin = (p: P) => (
  <Picto {...p}>
    <circle cx="12" cy="12" r="8.5" pathLength={1} />
    <circle cx="12" cy="12" r="5" pathLength={1} />
  </Picto>
);

export const PictoArrowUp = (p: P) => (
  <Picto {...p}>
    <path d="M12 19V5M6 11l6-6 6 6" pathLength={1} />
  </Picto>
);

export const PictoArrowDown = (p: P) => (
  <Picto {...p}>
    <path d="M12 5v14M6 13l6 6 6-6" pathLength={1} />
  </Picto>
);

export const PictoBolt = (p: P) => (
  <Picto {...p}>
    <path d="M13 2 5 14h6l-1 8 8-12h-6l1-8z" pathLength={1} />
  </Picto>
);

export const PictoTarget = (p: P) => (
  <Picto {...p}>
    <circle cx="12" cy="12" r="7.5" pathLength={1} />
    <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" pathLength={1} />
    <Dot cx={12} cy={12} r={1.4} />
  </Picto>
);

// Piment : le mode 18+.
export const PictoChili = (p: P) => (
  <Picto {...p}>
    <path d="M15 8.5c-.5 5-4.5 9.5-11 11 6.5 3 15-1 15-9a3 3 0 0 0-4-2Z" pathLength={1} />
    <path d="M17 8.6c0-2 1-3.6 3-4.1M15.5 8.4c-.4-1.2-1.4-2-2.8-2.1" pathLength={1} />
  </Picto>
);

// Chut : un doigt sur la bouche.
export const PictoShush = (p: P) => (
  <Picto {...p}>
    <circle cx="12" cy="12" r="9" pathLength={1} />
    <path d="M8 9.5h1.5M14.5 9.5H16M9 15.5h6M12 12.5v6" pathLength={1} />
  </Picto>
);

export const PictoEyes = (p: P) => (
  <Picto {...p}>
    <ellipse cx="7.5" cy="12" rx="4" ry="5.5" pathLength={1} />
    <ellipse cx="16.5" cy="12" rx="4" ry="5.5" pathLength={1} />
    <Dot cx={9} cy={12.5} r={1.5} />
    <Dot cx={18} cy={12.5} r={1.5} />
  </Picto>
);

export const PictoWave = (p: P) => (
  <Picto {...p}>
    <path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.6-2.2L3.2 15a1.6 1.6 0 0 1 2.4-2.1L8 15" pathLength={1} />
  </Picto>
);

export const PictoThumbUp = (p: P) => (
  <Picto {...p}>
    <path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 2.8 1.6L13.5 10h5a2 2 0 0 1 2 2.3l-1.1 6A2 2 0 0 1 17.4 20H7" pathLength={1} />
  </Picto>
);

export const PictoSparkle = (p: P) => (
  <Picto {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" pathLength={1} />
  </Picto>
);

export const PictoShuffle = (p: P) => (
  <Picto {...p}>
    <path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.6 0 2.8-1.4 3.8-3.2M13.7 10.2C14.7 8.4 15.9 7 17.5 7H21M18 4l3 3-3 3M18 14l3 3-3 3" pathLength={1} />
  </Picto>
);

export const PictoPencil = (p: P) => (
  <Picto {...p}>
    <path d="M14.5 5.5 18.5 9.5M4 20l1-4.5L15.5 5a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19 4 20Z" pathLength={1} />
  </Picto>
);

export const PictoDice = (p: P) => <Picto {...p}>{GAMES.dice.draw}</Picto>;

// « 3 🍺 » en texte : le nombre suivi de la chope, alignée sur la ligne.
export function Sips({ n, className = "" }: { n: ReactNode; className?: string }) {
  return (
    <span className={`nx-sips ${className}`}>
      {n}
      <PictoPint />
      <span className="sr-only"> gorgée{n === 1 ? "" : "s"}</span>
    </span>
  );
}
