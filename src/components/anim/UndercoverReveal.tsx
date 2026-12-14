"use client";

import { Avatar, cleanName } from "../ui/Players";

type P = { slug: string; name: string };

// Révélation de l'imposteur : un projecteur tombe sur lui, il grossit en
// rouge pendant que les autres passent en gris, puis « IMPOSTEUR » glitche et
// les deux mots apparaissent. CSS pur, joué une seule fois au montage.
export default function UndercoverReveal({
  players,
  impostorSlug,
  impostorWord,
  civilWord,
  misterWhite,
}: {
  players: P[];
  impostorSlug?: string;
  impostorWord?: string;
  civilWord?: string;
  misterWhite?: boolean;
}) {
  const impostor = players.find((p) => p.slug === impostorSlug);
  const others = players.filter((p) => p.slug !== impostorSlug);
  // Imposteur au centre : 2 joueurs max de chaque côté (case vide pour
  // équilibrer), le reste en petit dessous.
  const k = Math.min(others.length, 4);
  const left = others.slice(0, Math.ceil(k / 2));
  const right = others.slice(left.length, k);
  const rest = others.slice(k);

  const tile = (p: P, sus: boolean) => (
    <div key={p.slug} className={`an-uc-tile ${sus ? "an-uc-sus" : "an-uc-dim"}`}>
      <Avatar name={p.name} slug={p.slug} size={sus ? 40 : 32} />
      <b className="w-full truncate">{cleanName(p.name)}</b>
    </div>
  );

  return (
    <div className="an-uc-stage" aria-hidden="true">
      <div className="an-uc-spot" />
      <p className="an-uc-cap">Les votes sont tombés…</p>
      <div className="an-uc-row">
        {left.map((p) => tile(p, false))}
        {impostor && tile(impostor, true)}
        {right.map((p) => tile(p, false))}
        {left.length > right.length && <div className="an-uc-tile invisible" />}
      </div>
      {rest.length > 0 && (
        <div className="an-uc-rest">
          {rest.map((p) => (
            <span key={p.slug} className="an-uc-dim">
              <Avatar name={p.name} slug={p.slug} size={22} />
            </span>
          ))}
        </div>
      )}
      <div className="an-uc-glitch font-display" data-t="IMPOSTEUR">
        IMPOSTEUR
      </div>
      <p className="an-uc-words">
        {misterWhite ? (
          <>Mister White : <b>aucun mot</b></>
        ) : (
          <>Son mot : <b>{impostorWord}</b></>
        )}{" "}
        · les autres : <b>{civilWord}</b>
      </p>
    </div>
  );
}
