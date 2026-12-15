"use client";

import { useEffect, type CSSProperties } from "react";
import type { GameState } from "@/lib/game/types";
import { playSound } from "@/lib/sound";
import { Button } from "../ui/Button";
import { CountUp, Waiting } from "../ui/Feedback";
import { Screen, Section } from "../ui/Layout";
import { cleanName, isBotName, playerColor, PlayerRow } from "../ui/Players";
import { NeonText, type Tube } from "../neon/Neon";
import { FinalConfetti, FinalFoam } from "../anim/FinalConfetti";
import { PictoBot, PictoCrown, PictoPint, Sips } from "../neon/Pictos";

// Ordre d'arrivée du podium (2e, 1er, 3e à l'écran) : le 3e, puis le 2e, puis le 1er.
const STEP_DELAYS = [0.7, 1.2, 0.2];
// Tube de chaque marche, dans l'ordre d'affichage (2e, 1er, 3e).
const STEP_TUBES: Tube[] = ["cyan", "amber", "pink"];
const STEP_RANKS = [2, 1, 3];

export default function FinalScreen({
  game,
  mySlug,
  isHost,
  onAssignCulSec,
  onRejouer,
  onNewRoom,
}: {
  game: GameState;
  mySlug: string;
  isHost: boolean;
  onAssignCulSec: (targetSlug: string) => void;
  onRejouer: () => void;
  onNewRoom: () => void;
}) {
  // Fanfare du cul sec, une fois à l'arrivée sur le verdict.
  useEffect(() => playSound("culsec"), []);
  const ranked = [...game.playersPublic].sort((a, b) => b.gulpsTotal - a.gulpsTotal);
  const rule = game.culSecRule ?? "last";
  const max = ranked[0]?.gulpsTotal ?? 0;
  const mostDrunk = ranked.filter((p) => p.gulpsTotal === max);
  // Même règle que le serveur (culSecWinnerSlug) : tri croissant stable.
  const sober = [...game.playersPublic].sort((a, b) => a.gulpsTotal - b.gulpsTotal)[0];
  const target = game.playersPublic.find((p) => p.slug === game.culSecTargetSlug);
  const solo = game.playersPublic.length === 1;

  let banner: React.ReactNode;
  if (solo) {
    banner = <BannerText title="Partie terminée" sub={`${max} gorgée${max > 1 ? "s" : ""} au compteur. Santé !`} />;
  } else if (rule === "last") {
    banner = (
      <BannerText
        title={mostDrunk.map((p) => cleanName(p.name)).join(" & ")}
        sub={`${mostDrunk.length > 1 ? "Ex æquo, ils finissent" : "Le plus arrosé finit"} sur un cul sec !`}
      />
    );
  } else if (target) {
    banner = <BannerText title={cleanName(target.name)} sub={`Désigné par ${cleanName(sober.name)}, le plus sobre de la soirée.`} />;
  } else if (sober.slug === mySlug) {
    banner = (
      <div>
        <div className="font-display text-2xl font-extrabold">Tu es le plus sobre !</div>
        <p className="mb-3 text-ink-2">Choisis qui boit le cul sec final.</p>
        <div className="flex flex-col gap-2 text-left">
          {game.playersPublic
            .filter((p) => p.slug !== mySlug)
            .map((p) => (
              <PlayerRow key={p.slug} name={p.name} slug={p.slug} onClick={() => onAssignCulSec(p.slug)} right={<PictoPint className="text-xl text-beer" />} />
            ))}
        </div>
      </div>
    );
  } else {
    banner = <Waiting>{cleanName(sober.name)}, le plus sobre, choisit qui boit le cul sec…</Waiting>;
  }

  const podium = ranked.slice(0, 3);
  return (
    <Screen
      actions={
        <>
          {isHost ? (
            <Button onClick={onRejouer} haptics="success">
              Rejouer avec la même table
            </Button>
          ) : (
            <Waiting>L&apos;hôte peut relancer une partie</Waiting>
          )}
          <Button variant="ghost" onClick={onNewRoom}>
            Quitter le salon
          </Button>
        </>
      }
    >
      <FinalConfetti />
      <FinalFoam />
      <div className="py-2 text-center">
        <NeonText as="h1" text="Le verdict" tube="pink" className="nx-verdict" />
        <p className="nx-caption mt-1">
          Fin de soirée · {game.round} manche{game.round > 1 ? "s" : ""}
        </p>
      </div>

      <div className="nx-plate nx-culsec animate-pop">
        <div className="nx-culsec-label">
          <PictoPint />
          Cul sec final
        </div>
        {banner}
      </div>

      {!solo && (
        <>
          <div className="an-final-podium nx-podium flex items-end justify-center">
            {[podium[1], podium[0], podium[2]].map((p, i) =>
              p ? (
                <div
                  key={p.slug}
                  className={`an-final-step nx-step nx-t-${STEP_TUBES[i]}`}
                  data-rank={STEP_RANKS[i]}
                  style={{ animationDelay: `${STEP_DELAYS[i]}s`, "--step-d": `${STEP_DELAYS[i]}s` } as CSSProperties}
                >
                  <div className="relative" style={{ "--c": playerColor(p.slug) } as CSSProperties}>
                    <span className="nx-ring cs-avatar">
                      {isBotName(p.name) ? <PictoBot /> : cleanName(p.name).charAt(0).toUpperCase()}
                    </span>
                    {i === 1 && (
                      <span className="an-final-crown" aria-hidden>
                        <PictoCrown />
                      </span>
                    )}
                  </div>
                  <span className="nx-name max-w-full">
                    {cleanName(p.name)}
                    {p.slug === mySlug ? " (toi)" : ""}
                  </span>
                  <div className="nx-step-block">
                    <span className="nx-rank" aria-label={`${STEP_RANKS[i]}e`}>
                      {STEP_RANKS[i]}
                    </span>
                    <Sips className="nx-step-gulps" n={<CountUp value={p.gulpsTotal} duration={1200} />} />
                  </div>
                </div>
              ) : (
                <div key={i} className="w-[31%]" />
              )
            )}
          </div>
          <div className="nx-floor" aria-hidden="true" />
        </>
      )}

      <Section title="Classement des gorgées">
        <div className="stagger flex flex-col gap-2">
          {ranked.map((p, i) => (
            <PlayerRow
              key={p.slug}
              name={p.name}
              slug={p.slug}
              me={p.slug === mySlug}
              detail={i === 0 && max > 0 ? "Le plus arrosé" : p.slug === sober.slug ? "Le plus sobre" : undefined}
              right={
                <span className="font-display text-xl font-extrabold tabular-nums">
                  <CountUp value={p.gulpsTotal} duration={1000} />
                </span>
              }
            />
          ))}
        </div>
      </Section>
    </Screen>
  );
}

function BannerText({ title, sub }: { title: string; sub: string }) {
  return (
    <>
      <div className="nx-culsec-name">{title}</div>
      <p className="mt-1 text-ink-2">{sub}</p>
    </>
  );
}
