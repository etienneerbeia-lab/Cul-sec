"use client";

import { useEffect } from "react";
import { roundTypeById } from "@/lib/game/roundTypes";
import { playSound } from "@/lib/sound";
import type { GameState } from "@/lib/game/types";
import { Button } from "../ui/Button";
import { Waiting } from "../ui/Feedback";
import { Screen } from "../ui/Layout";
import { Avatar, PlayerName } from "../ui/Players";
import { NeonText } from "../neon/Neon";
import { GameIcon, gameTone, toneStyle } from "../neon/Pictos";

// Le grésillement part quand l'enseigne commence à s'allumer : après le
// balayage de transition s'il y en a un (voir anim/transition.css).
function useIgnitionSound() {
  useEffect(() => {
    const wipe = document.getElementById("app")?.classList.contains("an-trans-on");
    const id = setTimeout(() => playSound("neon"), wipe ? 950 : 250);
    return () => clearTimeout(id);
  }, []);
}

// Écran d'ouverture de chaque manche, commun à tous les mini-jeux : le nom
// du jeu s'allume comme une enseigne sur sa plaque (le tube grésille, puis
// tient), avec le numéro de manche et une phrase d'accroche. Les règles
// détaillées vivent dans le menu (bottom sheet), ouvert par « Voir les règles ».
export default function RoundIntroScreen({
  game,
  isHost,
  busy,
  onConfirm,
  onShowRules,
}: {
  game: GameState;
  isHost: boolean;
  busy: boolean;
  onConfirm: () => void;
  onShowRules: () => void;
}) {
  const rt = roundTypeById(game.roundTypeId as string);
  const duelists = rt.id === "duel" && game.duelists ? game.duelists.map((i) => game.playersPublic[i]) : null;
  useIgnitionSound();
  return (
    <Screen
      actions={
        isHost ? (
          <Button disabled={busy} haptics="turn" onClick={onConfirm}>
            C&apos;est parti !
          </Button>
        ) : (
          <Waiting>L&apos;hôte lance la manche…</Waiting>
        )
      }
    >
      <div className="cs-intro nx-intro" data-amber={gameTone(rt.id) === "var(--nx-amber)" || undefined}>
        <div className="nx-plate nx-sign" style={toneStyle(rt.id)}>
          <div className="nx-sign-icon" aria-hidden="true">
            <GameIcon id={rt.id} fallback={rt.icon} className="nx-draw" />
          </div>
          <NeonText as="h1" text={rt.label} className="nx-sign-name" />
        </div>

        <p className="nx-intro-hook">{rt.tagline}</p>

        <div className="nx-intro-round">
          <span>
            Manche {game.round}
            {game.totalRounds ? <span className="nx-of"> sur {game.totalRounds}</span> : null}
          </span>
          {game.totalRounds && game.totalRounds <= 20 ? (
            <span className="nx-bulbs" aria-hidden="true">
              {Array.from({ length: game.totalRounds }, (_, i) => (
                <span
                  key={i}
                  className="nx-bulb"
                  data-state={i + 1 < game.round ? "done" : i + 1 === game.round ? "now" : undefined}
                />
              ))}
            </span>
          ) : null}
        </div>

        {duelists && (
          <div className="cs-intro-duel">
            {duelists.map((p, i) => (
              <div key={p.slug} className="contents">
                {i === 1 && <span className="nx-intro-vs">VS</span>}
                <div className="flex min-w-0 flex-col items-center gap-1.5">
                  <Avatar name={p.name} slug={p.slug} size={52} />
                  <PlayerName name={p.name} />
                </div>
              </div>
            ))}
          </div>
        )}

        <button type="button" className="cs-intro-rules" onClick={onShowRules}>
          Voir les règles
        </button>
      </div>
    </Screen>
  );
}
