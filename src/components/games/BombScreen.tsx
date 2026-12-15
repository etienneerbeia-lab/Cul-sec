"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { BOMB_ANSWER_MAX, BOMB_GULPS, BOMB_MAX_MS, normalizeAnswer } from "@/lib/games/bomb";
import { serverNow } from "@/lib/clock";
import { haptic } from "@/lib/haptics";
import { playSound } from "@/lib/sound";
import { useGame } from "../GameContext";
import { useBarScene } from "../neon/Neon";
import { Waiting } from "../ui/Feedback";
import { Screen } from "../ui/Layout";
import { cleanName } from "../ui/Players";
import { NextRoundActions } from "../ui/Results";

// Une couleur de tube par place à table, pour suivre qui a dit quoi.
const TUBES = ["pink", "cyan", "amber", "green"] as const;

export default function BombScreen() {
  useBarScene();
  const { game } = useGame();
  return game.phase === "showdown" ? <BombBoom /> : <BombLive />;
}

function useTubeOf() {
  const { game } = useGame();
  return (slug: string) => TUBES[Math.max(0, game.playersPublic.findIndex((p) => p.slug === slug)) % TUBES.length];
}

function nameOf(game: { playersPublic: { slug: string; name: string }[] }, slug: string) {
  return cleanName(game.playersPublic.find((p) => p.slug === slug)?.name ?? "?");
}

// La « chaleur » de la bombe ne dépend que du temps écoulé : elle s'agite
// de plus en plus, sans jamais trahir le temps qui reste.
function useHeat(startedAt: number): number {
  const [heat, setHeat] = useState(0);
  useEffect(() => {
    const tickHeat = () => setHeat(Math.min(1, Math.max(0, (serverNow() - startedAt) / BOMB_MAX_MS)));
    tickHeat();
    const id = setInterval(tickHeat, 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return heat;
}

function BombLive() {
  const { game, mySlug } = useGame();
  const b = game.bomb!;
  const tubeOf = useTubeOf();
  const heat = useHeat(b.startedAt);
  const mine = b.holder === mySlug;
  const seated = game.playersPublic.some((p) => p.slug === mySlug);

  // La bombe arrive dans mes mains : ça vibre.
  useEffect(() => {
    if (!mine) return;
    haptic("warn");
    playSound("tap");
  }, [mine, b.answers.length]);

  const recent = b.answers.slice(-4);
  const holderName = nameOf(game, b.holder);

  let actions;
  if (mine) actions = <PassForm key={b.answers.length} />;
  else
    actions = (
      <Waiting>
        {seated ? `${holderName} cherche une réponse…` : `${holderName} a la bombe…`}
      </Waiting>
    );

  return (
    <Screen actions={actions} className="bx-screen">
      <header className="bx-head">
        <p className="bx-label">Bombe · catégorie</p>
        <h2 className="bx-category">{b.category}</h2>
      </header>

      <div className="bx-stage" style={{ "--heat": heat.toFixed(2) } as CSSProperties}>
        <BombSvg key={b.answers.length} className={`bx-bomb ${mine ? "bx-bomb-mine" : ""}`} />
      </div>

      <p className={`bx-holder ${mine ? "bx-holder-mine" : ""}`} aria-live="polite">
        {mine ? (
          "Tu as la bombe !"
        ) : (
          <>
            <span className={`bx-name bx-t-${tubeOf(b.holder)}`}>{holderName}</span> a la bombe
          </>
        )}
      </p>

      <ol className="bx-chain" aria-label="Réponses données">
        {recent.map((a, i) => (
          <li key={b.answers.length - recent.length + i} className="bx-bubble">
            <span className={`bx-name bx-t-${tubeOf(a.slug)}`}>{nameOf(game, a.slug)}</span>
            <span className="bx-answer">{a.text}</span>
          </li>
        ))}
      </ol>
    </Screen>
  );
}

// Champ « ta réponse » : remonté à chaque passe (key), donc vide et
// focalisé dès que la bombe revient.
function PassForm() {
  const { game, busy, act } = useGame();
  const b = game.bomb!;
  const [text, setText] = useState("");
  const [dup, setDup] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || busy) return;
    const key = normalizeAnswer(clean);
    if (b.answers.some((x) => normalizeAnswer(x.text) === key)) {
      setDup(true);
      haptic("warn");
      playSound("buzz");
      return;
    }
    haptic("impact");
    act({ type: "bombPass", text: clean });
  }

  return (
    <form className="bx-pass" onSubmit={submit}>
      <label className="sr-only" htmlFor="bomb-answer">
        Ta réponse : {b.category}
      </label>
      <input
        id="bomb-answer"
        ref={inputRef}
        className="cs-input bx-input"
        placeholder={b.placeholder}
        value={text}
        maxLength={BOMB_ANSWER_MAX}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        aria-invalid={dup}
        aria-describedby={dup ? "bomb-dup" : undefined}
        onChange={(e) => {
          setText(e.target.value);
          setDup(false);
        }}
      />
      <button type="submit" className="cs-btn nx-tube bx-send" disabled={busy || !text.trim()}>
        Passer
      </button>
      {dup && (
        <p id="bomb-dup" role="alert" className="bx-dup">
          Déjà dit ! Trouve autre chose.
        </p>
      )}
    </form>
  );
}

function BombBoom() {
  const { game, mySlug } = useGame();
  const b = game.bomb!;
  const tubeOf = useTubeOf();
  const loser = b.explodedOn ?? b.holder;
  const me = loser === mySlug;
  const heldS = b.explodeAt > b.startedAt ? Math.round((b.explodeAt - b.startedAt) / 1000) : null;

  useEffect(() => {
    haptic(me ? "drink" : "impact");
    playSound("impact");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Screen actions={<NextRoundActions />} className="bx-screen">
      <div className="bx-flash" aria-hidden="true" />
      <div className="bx-boom-wrap">
        <p className="bx-boom" aria-hidden="true">
          BOUM
        </p>
        <h2 className="bx-verdict">
          {me ? "Tu bois" : `${nameOf(game, loser)} boit`} {BOMB_GULPS} gorgées
        </h2>
        <p className="bx-sub">
          {me ? "Elle a explosé dans tes mains." : "Elle a explosé dans ses mains."}
          {heldS !== null && ` La mèche a tenu ${heldS} s.`}
        </p>
      </div>

      <section className="bx-recap">
        <h3 className="bx-recap-title">
          {b.answers.length === 0
            ? "Personne n'a rien trouvé"
            : `${b.answers.length} réponse${b.answers.length > 1 ? "s" : ""} · ${b.category}`}
        </h3>
        {b.answers.length > 0 && (
          <ol className="bx-recap-list">
            {b.answers.map((a, i) => (
              <li key={i}>
                <span className={`bx-name bx-t-${tubeOf(a.slug)}`}>{nameOf(game, a.slug)}</span>
                <span className="bx-answer">{a.text}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </Screen>
  );
}

// La bombe dessinée comme une enseigne : un seul tube rose, mèche ambre,
// étincelle qui crépite.
function BombSvg({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" strokeLinecap="round" aria-hidden="true">
      <circle cx="90" cy="120" r="62" className="bx-body" strokeWidth="3.5" />
      <rect x="114" y="48" width="26" height="22" rx="4" transform="rotate(35 127 59)" className="bx-body" strokeWidth="3.5" />
      <path d="M60 100a34 34 0 0 1 20-18" className="bx-shine" strokeWidth="3" />
      <path d="M138 48c6-14 18-20 30-14" className="bx-fuse" strokeWidth="3" />
      <g className="bx-spark">
        <circle cx="168" cy="34" r="6" />
        <path d="M168 20v-6M180 28l5-4M182 40h6M156 26l-5-4" strokeWidth="2.5" />
      </g>
    </svg>
  );
}
