"use client";

import { Fragment, useEffect, type CSSProperties, type ReactNode, type SVGProps } from "react";

// Décor « enseigne néon » (mur de briques sur le fond de page) tant qu'un
// écran qui l'utilise est monté : accueil, salon et écrans de jeu de la
// Soirée. Compteur partagé : quand le salon cède la place à la partie, le
// décor ne s'éteint pas entre les deux.
let barUsers = 0;
export function useBarScene(on = true) {
  useEffect(() => {
    if (!on) return;
    const body = document.body;
    barUsers++;
    body.dataset.scene = "bar";
    return () => {
      barUsers--;
      if (barUsers === 0 && body.dataset.scene === "bar") delete body.dataset.scene;
    };
  }, [on]);
}

// Titre de section du salon : phrase simple, compteur optionnel en ambre.
export function NeonSection({
  title,
  count,
  children,
  className = "",
}: {
  title: ReactNode;
  count?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`nx-section ${className}`}>
      <h2 className="nx-h2">
        {title}
        {count !== undefined && <span className="nx-count">{count}</span>}
      </h2>
      {children}
    </section>
  );
}

// Icônes dessinées comme des tubes : un seul trait, arrondi, même épaisseur.
function Svg({ children, ...rest }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconDice = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <circle cx="8.5" cy="8.5" r="0.6" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="0.6" fill="currentColor" />
    <circle cx="12" cy="12" r="0.6" fill="currentColor" />
  </Svg>
);

export const IconPint = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <path d="M6 5h11l-1.3 14.2a1.5 1.5 0 0 1-1.5 1.3H8.8a1.5 1.5 0 0 1-1.5-1.3L6 5Z" />
    <path d="M6.4 9h10.2" />
    <path d="M17 8h1.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2" />
  </Svg>
);

export const IconTrophy = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
    <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" />
    <path d="M12 13v4M8.5 20h7M10 17h4" />
  </Svg>
);

export const IconShare = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <path d="M12 15V4M8 7.5 12 3.5l4 4" />
    <path d="M7 10.5H6a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5.5a2 2 0 0 0-2-2h-1" />
  </Svg>
);

export const IconCheck = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);

export const IconBot = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <rect x="4.5" y="8" width="15" height="11" rx="3.5" />
    <path d="M12 8V4.5M9.5 13h.01M14.5 13h.01M2.5 12.5v3M21.5 12.5v3" />
    <circle cx="12" cy="4" r="1" />
  </Svg>
);

export const IconPencil = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <path d="M14.5 5.5 18.5 9.5M4 20l1-4.5L15.5 5a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19 4 20Z" />
  </Svg>
);

// Couleurs de tube de l'enseigne (voir neon.css).
export type Tube = "pink" | "cyan" | "amber" | "green";

// Texte en tube néon qui s'allume lettre par lettre en grésillant. Une
// lettre « fatiguée » s'allume en dernier et sautille de temps en temps,
// comme sur une vraie enseigne. La taille suit le mot le plus long pour que
// la Monoton (très large) tienne toujours sur la plaque.
export function NeonText({
  text,
  tube = "pink",
  as: Tag = "span",
  className = "",
}: {
  text: string;
  tube?: Tube;
  as?: "span" | "h1" | "h2" | "div";
  className?: string;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  // Un nom long (« Tu préfères / Qui de nous ») tient sur deux lignes plutôt
  // que de s'empiler mot par mot.
  const chars = [...text].length;
  const longest = Math.max(1, ...words.map((w) => [...w].length), chars > 12 ? Math.ceil(chars / 2) : 0);
  const letters = words.flatMap((w) => [...w]).filter((c) => /\p{L}|\p{N}/u.test(c));
  // Lettre fatiguée : vers les deux tiers du texte, jamais la première.
  const faulty = letters.length > 2 ? Math.round((letters.length - 1) * 0.66) : -1;
  let n = 0;
  return (
    <Tag
      className={`nx-text nx-t-${tube} ${className}`}
      style={{ "--len": longest } as CSSProperties}
      aria-label={text}
    >
      {words.map((w, wi) => (
        <Fragment key={wi}>
          {wi > 0 && " "}
          <span className="nx-word" aria-hidden="true">
          {[...w].map((c, ci) => {
            const lit = /\p{L}|\p{N}/u.test(c);
            const i = lit ? n++ : n;
            return (
              <span
                key={ci}
                className={`nx-l${lit && i === faulty ? " nx-l-faulty" : ""}`}
                style={{ "--i": i } as CSSProperties}
              >
                {c}
              </span>
            );
          })}
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}

export const IconCrown = (p: SVGProps<SVGSVGElement>) => (
  <Svg {...p}>
    <path d="M4 17.5 3 7.5l5 4 4-6.5 4 6.5 5-4-1 10H4Z" />
    <path d="M4.5 20.5h15" />
  </Svg>
);
