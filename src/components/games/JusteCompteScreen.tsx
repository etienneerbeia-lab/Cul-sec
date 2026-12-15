"use client";

import "./juste-compte.css";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { haptic } from "@/lib/haptics";
import { playSound } from "@/lib/sound";
import { JC_ASK_MS, JC_MAX_GUESS } from "@/lib/games/justeCompte";
import type { JusteCompteQuestion, JusteCompteResult } from "@/lib/justecompte/types";
import type { PlayerPublic } from "@/lib/game/types";
import { useGame } from "../GameContext";
import { useBarScene } from "../neon/Neon";
import { Button } from "../ui/Button";
import { TimerBar, Waiting } from "../ui/Feedback";
import { Screen } from "../ui/Layout";
import { cleanName, playerColor } from "../ui/Players";
import { GulpList, NextRoundActions, sumGulps } from "../ui/Results";

// ---------- Nombres ----------

// Les années restent collées (2007) ; au-delà de 9 999, espaces fines.
export function formatNum(v: number, kind: JusteCompteQuestion["kind"]): string {
  if (kind === "year" || Math.abs(v) < 10000) return String(v);
  return v.toLocaleString("fr-FR").replace(/\s/g, " ");
}

function withUnit(v: number, q: JusteCompteQuestion): string {
  const s = formatNum(v, q.kind);
  if (!q.unit) return s;
  return q.unit === "°" ? `${s}°` : `${s} ${q.unit}`;
}

// « à 1 an près », « à 6 ans », « à 12 m »…
function gapLabel(gap: number, q: JusteCompteQuestion, winner: boolean): string {
  if (gap === 0) return "pile !";
  const amount =
    q.kind === "year" ? `${gap} ${gap > 1 ? "ans" : "an"}` : q.unit ? withUnit(gap, q) : formatNum(gap, q.kind);
  return winner ? `à ${amount} près` : `à ${amount}`;
}

// Espace insécable avant « ? », comme il se doit en français.
const fr = (s: string) => s.replace(/ ([?!:;])/g, "\u00a0$1");

// ---------- Écran ----------

export default function JusteCompteScreen() {
  useBarScene();
  const { game } = useGame();
  const j = game.justeCompte!;
  if (game.phase === "showdown") return <Recap />;
  if (j.stage === "reveal") return <Reveal key={`r${j.index}`} />;
  return <Ask key={`a${j.index}`} />;
}

function Header() {
  const { game } = useGame();
  const j = game.justeCompte!;
  const q = j.questions[j.index];
  return (
    <header className="jc-head">
      <p className="jc-kick">
        Juste compte · question {j.index + 1} sur {j.questions.length}
      </p>
      <h2 className="jc-q">{fr(q.prompt)}</h2>
      <p className="jc-sub">Le plus proche gagne, le plus loin boit.</p>
    </header>
  );
}

function Ask() {
  const { game, mySlug, busy, act } = useGame();
  const j = game.justeCompte!;
  const q = j.questions[j.index];
  const mine = j.guesses[mySlug];
  const [digits, setDigits] = useState("");
  const value = digits === "" ? null : Number(digits);
  const total = game.playersPublic.length;

  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (value === null || busy || mine !== undefined) return;
    haptic("select");
    playSound("tap");
    act({ type: "jcGuess", value });
  }

  return (
    <Screen
      actions={
        mine !== undefined ? (
          <Waiting>
            {j.responded.length} sur {total} ont répondu
          </Waiting>
        ) : (
          <Button type="submit" form="jc-form" className="nx-tube" disabled={value === null || busy}>
            Valider
          </Button>
        )
      }
    >
      <Header />
      <div className="mt-4">
        <TimerBar deadlineAt={game.timer?.deadlineAt} totalMs={JC_ASK_MS} />
      </div>
      {mine !== undefined ? (
        <div className="jc-sent">
          <span className="jc-sent-label">Ta réponse</span>
          <span className="jc-sent-num">{withUnit(mine, q)}</span>
        </div>
      ) : (
        <form id="jc-form" onSubmit={submit} className="jc-form">
          <label htmlFor="jc-input" className="jc-sent-label">
            Ta réponse
          </label>
          <div className="jc-field">
            <input
              id="jc-input"
              className="jc-input"
              inputMode="numeric"
              autoComplete="off"
              enterKeyHint="done"
              placeholder="?"
              autoFocus
              value={value === null ? "" : formatNum(value, q.kind)}
              onChange={(e) => {
                // 7 chiffres au plus : jamais au-delà de JC_MAX_GUESS.
                setDigits(e.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, String(JC_MAX_GUESS).length));
              }}
            />
            {q.unit && <span className="jc-unit">{q.unit}</span>}
          </div>
        </form>
      )}
      <ul className="jc-dots" aria-label={`${j.responded.length} sur ${total} ont répondu`}>
        {game.playersPublic.map((p) => (
          <li key={p.slug} data-on={j.responded.includes(p.slug)} style={{ "--c": playerColor(p.slug) } as CSSProperties}>
            {cleanName(p.name)}
          </li>
        ))}
      </ul>
    </Screen>
  );
}

// ---------- Révélation : la droite graduée ----------

// Pas « rond » (1, 2, 5 × 10ⁿ) pour environ `target` graduations.
function niceStep(span: number, target: number): number {
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const f = raw / mag;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * mag;
}

interface Pin {
  p: PlayerPublic;
  v: number;
  x: number; // 0..1
  row: number;
  order: number;
  tagLeft: number; // px
  tagW: number;
}

const ROW_H = 40;
const TAG_H = 26;
const PIN_STEP = 0.35; // s entre deux punaises

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(340);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function NumberLine({ q, res }: { q: JusteCompteQuestion; res: JusteCompteResult }) {
  const { game } = useGame();
  const [ref, W] = useWidth();
  const answered = game.playersPublic.filter((p) => res.guesses[p.slug] !== null);
  const values = [...answered.map((p) => res.guesses[p.slug]!), res.answer];
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  const pad = Math.max((hi - lo) * 0.12, q.kind === "year" ? 2 : Math.max(1, Math.abs(res.answer) * 0.06));
  lo = Math.max(0, lo - pad);
  hi = hi + pad;
  const step = niceStep(hi - lo, 4);
  const ticks: number[] = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(Math.round(t * 1e6) / 1e6);
  const xOf = (v: number) => (v - lo) / (hi - lo);

  // Du plus loin au plus proche : le suspense monte jusqu'à la réponse.
  const gap = (s: string) => Math.abs(res.guesses[s]! - res.answer);
  const reveal = [...answered].sort((a, b) => gap(b.slug) - gap(a.slug));
  const pins: Pin[] = [];
  const rowsEnd: number[] = [];
  [...answered]
    .sort((a, b) => res.guesses[a.slug]! - res.guesses[b.slug]!)
    .forEach((p) => {
      const v = res.guesses[p.slug]!;
      const x = xOf(v);
      const label = `${cleanName(p.name)} ${formatNum(v, q.kind)}`;
      const tagW = Math.min(W * 0.62, label.length * 7.6 + 20);
      const tagLeft = Math.max(0, Math.min(W - tagW, x * W - tagW / 2));
      let row = rowsEnd.findIndex((end) => end + 6 <= tagLeft);
      if (row === -1) row = rowsEnd.length;
      rowsEnd[row] = tagLeft + tagW;
      pins.push({ p, v, x, row, tagLeft, tagW, order: reveal.indexOf(p) });
    });
  const rows = Math.max(1, rowsEnd.length);
  const lineY = rows * ROW_H + 30;
  const answerAt = 0.3 + reveal.length * PIN_STEP + 0.35;

  useEffect(() => {
    const t = setTimeout(() => {
      haptic("impact");
      playSound("impact");
    }, answerAt * 1000);
    return () => clearTimeout(t);
  }, [answerAt]);

  return (
    <div
      ref={ref}
      className="jc-line"
      style={{ height: lineY + 86, "--line-y": `${lineY}px`, "--answer-at": `${answerAt}s` } as CSSProperties}
      role="img"
      aria-label={`Réponse : ${withUnit(res.answer, q)}. ${answered
        .map((p) => `${cleanName(p.name)} : ${formatNum(res.guesses[p.slug]!, q.kind)}`)
        .join(", ")}.`}
    >
      {/* Deux calques : toutes les tiges, puis toutes les étiquettes par-dessus. */}
      {(["stem", "tag"] as const).map((layer) =>
        pins.map(({ p, v, x, row, tagLeft, order }) => {
          const tagTop = lineY - (row + 1) * ROW_H - 4;
          const state = res.winners.includes(p.slug) ? "win" : res.losers.includes(p.slug) ? "lose" : undefined;
          const style = { "--c": playerColor(p.slug), "--d": `${0.3 + order * PIN_STEP}s` } as CSSProperties;
          return layer === "stem" ? (
            <span
              key={`s-${p.slug}`}
              className="jc-stem"
              style={{ ...style, left: x * W - 1, top: tagTop + TAG_H, height: lineY - tagTop - TAG_H }}
            />
          ) : (
            <span key={`t-${p.slug}`} className="jc-tag" data-state={state} style={{ ...style, left: tagLeft, top: tagTop }}>
              {cleanName(p.name)} {formatNum(v, q.kind)}
            </span>
          );
        })
      )}
      <div className="jc-axis" />
      {ticks.map((t) => (
        <div key={t} className="jc-tick" style={{ left: xOf(t) * W }}>
          <span>{formatNum(t, q.kind)}</span>
        </div>
      ))}
      <div className="jc-answer" style={{ left: xOf(res.answer) * W }}>
        <span className="jc-answer-bar" />
        {/* Le nombre reste dans l'écran même si la réponse est au bord. */}
        <span
          className="jc-answer-num"
          style={{ translate: `${Math.max(56 - xOf(res.answer) * W, Math.min(0, W - 56 - xOf(res.answer) * W))}px 0` }}
        >
          {formatNum(res.answer, q.kind)}
        </span>
      </div>
    </div>
  );
}

function ResultTubes({
  q,
  res,
  delay,
  compact = false,
}: {
  q: JusteCompteQuestion;
  res: JusteCompteResult;
  delay?: string;
  compact?: boolean;
}) {
  const { game } = useGame();
  const name = (s: string) => cleanName(game.playersPublic.find((p) => p.slug === s)?.name ?? s);
  const gap = (s: string) => (res.guesses[s] === null ? null : Math.abs(res.guesses[s]! - res.answer));
  return (
    <div
      className={`jc-results ${compact ? "jc-results-compact" : ""}`}
      style={delay ? ({ "--rd": delay } as CSSProperties) : undefined}
    >
      {res.winners.map((s) => (
        <div key={s} className="jc-tube jc-tube-win">
          <span className="jc-tube-name">
            {name(s)}, {gapLabel(gap(s)!, q, true)}
          </span>
          <span className="jc-tube-verdict">gagne</span>
        </div>
      ))}
      {res.losers.map((s) => (
        <div key={s} className="jc-tube jc-tube-lose">
          <span className="jc-tube-name">
            {name(s)}, {gap(s) === null ? "pas répondu" : gapLabel(gap(s)!, q, false)}
          </span>
          <span className="jc-tube-verdict">boit {res.gulps}</span>
        </div>
      ))}
      {res.losers.length === 0 && <p className="jc-tie">Tout le monde à égalité : personne ne boit.</p>}
      {res.exact.length > 0 && res.losers.length > 0 && <p className="jc-tie">Pile poil : le plus loin boit double.</p>}
    </div>
  );
}

function Reveal() {
  const { game, busy, act } = useGame();
  const j = game.justeCompte!;
  const q = j.questions[j.index];
  const res = j.history[j.index];
  const last = j.index + 1 >= j.questions.length;
  if (!res) return null;
  const answeredCount = Object.values(res.guesses).filter((v) => v !== null).length;
  const resultsAt = 0.3 + answeredCount * PIN_STEP + 0.35 + 0.9;
  return (
    <Screen
      actions={
        <Button className="nx-tube" disabled={busy} onClick={() => act({ type: "jcNext" })}>
          {last ? "Voir les résultats" : "Question suivante"}
        </Button>
      }
    >
      <Header />
      <NumberLine q={q} res={res} />
      <ResultTubes q={q} res={res} delay={`${resultsAt}s`} />
    </Screen>
  );
}

// ---------- Fin de manche ----------

function Recap() {
  const { game } = useGame();
  const j = game.justeCompte!;
  return (
    <Screen actions={<NextRoundActions />}>
      <h2 className="jc-title">Juste compte</h2>
      <ol className="jc-recap">
        {j.questions.map((q, i) => {
          const res = j.history[i];
          if (!res) return null;
          return (
            <li key={q.id} className="jc-recap-item">
              <p className="jc-recap-q">{fr(q.prompt)}</p>
              <p className="jc-recap-a">{withUnit(res.answer, q)}</p>
              <ResultTubes q={q} res={res} compact />
            </li>
          );
        })}
      </ol>
      <GulpList rows={sumGulps(game, (game.drinks ?? []).map((d) => ({ slug: d.slug, gulps: d.n })))} />
    </Screen>
  );
}
