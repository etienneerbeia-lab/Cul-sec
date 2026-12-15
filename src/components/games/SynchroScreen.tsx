"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { serverNow } from "@/lib/clock";
import { SYNCHRO_MAX_LEN, SYNCHRO_NOSYNC_GULPS, SYNCHRO_OUT_GULPS, SYNCHRO_REVEAL_MS, SYNCHRO_WRITE_MS } from "@/lib/synchro/engine";
import type { SynchroResult } from "@/lib/synchro/types";
import { useBarScene } from "../neon/Neon";
import { useGame } from "../GameContext";
import { Button } from "../ui/Button";
import { TimerBar, Waiting } from "../ui/Feedback";
import { TextField } from "../ui/Form";
import { Screen } from "../ui/Layout";
import { cleanName } from "../ui/Players";
import { GulpList, NextRoundActions, sumGulps } from "../ui/Results";

// Rythme du dévoilement : les cartes se retournent une à une, puis la
// majorité s'allume en vert et les autres tremblent en rose.
const FLIP_STEP = 0.32;
const FLIP_START = 0.25;
const verdictAt = (n: number) => FLIP_START + n * FLIP_STEP + 0.35;
const flipAt = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;
const verdictDelay = (s: number) => ({ "--v": `${s}s` }) as CSSProperties;

function gulpsWord(n: number) {
  return `${n} gorgée${n > 1 ? "s" : ""}`;
}

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

export default function SynchroScreen() {
  useBarScene();
  const { game } = useGame();
  const s = game.synchro!;
  if (game.phase === "showdown") return <SynchroRecap />;
  if (s.stage === "reveal") return <SynchroReveal key={`r${s.index}`} />;
  return <SynchroWrite key={`w${s.index}`} />;
}

function ThemeTitle() {
  const { game } = useGame();
  const s = game.synchro!;
  return (
    <div className="sy-head">
      <h2 className="sy-theme">{s.prompts[s.index]}</h2>
      <p className="sy-step">
        Thème <span className="nx-count">{s.index + 1}</span> sur {s.count}
      </p>
    </div>
  );
}

function SynchroWrite() {
  const { game, mySlug, busy, act } = useGame();
  const s = game.synchro!;
  const [draft, setDraft] = useState("");
  const sent = s.responded.includes(mySlug);
  const send = () => {
    const word = draft.trim();
    if (word) act({ type: "synchroWord", word });
  };
  return (
    <Screen
      actions={
        sent ? (
          <Waiting>
            Mot envoyé · {s.responded.length}/{game.playersPublic.length}
          </Waiting>
        ) : (
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <TextField
              value={draft}
              maxLength={SYNCHRO_MAX_LEN}
              placeholder="Ton mot…"
              aria-label="Ton mot"
              autoCapitalize="sentences"
              autoComplete="off"
              enterKeyHint="send"
              onChange={(e) => setDraft(e.target.value)}
            />
            <Button type="submit" disabled={busy || !draft.trim()} haptics="success">
              Envoyer mon mot
            </Button>
          </form>
        )
      }
    >
      <TimerBar deadlineAt={game.timer?.deadlineAt} totalMs={SYNCHRO_WRITE_MS} />
      <ThemeTitle />
      <p className="sy-rule">Écris le mot que les autres vont écrire. Hors de la majorité, tu bois.</p>
      <div className="sy-grid">
        {game.playersPublic.map((p) => {
          const ready = s.responded.includes(p.slug);
          const mine = p.slug === mySlug ? s.words[mySlug] : undefined;
          return (
            <div key={p.slug} className="sy-card" data-state={ready ? "ready" : "wait"}>
              {mine ? <span className="sy-word">{mine}</span> : <span className="sy-mark" aria-hidden="true">?</span>}
              <span className="sy-name">
                {cleanName(p.name)}
                {p.slug === mySlug && " (toi)"}
              </span>
              <span className="sr-only">{ready ? "a écrit son mot" : "réfléchit"}</span>
            </div>
          );
        })}
      </div>
      {!sent && <AutoSubmit draft={draft} />}
    </Screen>
  );
}

function verdictLines(r: SynchroResult, name: (slug: string) => string): { tone: "good" | "bad"; title: string; sub: string } {
  const n = Object.keys(r.words).length;
  if (r.noSync) return { tone: "bad", title: "Aucune synchro", sub: `Tout le monde boit ${gulpsWord(SYNCHRO_NOSYNC_GULPS)}` };
  if (!r.outsiders.length) return { tone: "good", title: "Synchro parfaite", sub: "Personne ne boit" };
  const tiedTop = r.groups.filter((g) => g.slugs.length === r.groups[0].slugs.length).length > 1;
  const who = joinNames(r.outsiders.map(name));
  return {
    tone: "good",
    title: tiedTop ? `Égalité à ${r.groups[0].slugs.length} contre ${r.groups[0].slugs.length}` : `Synchro à ${r.majority.length} sur ${n}`,
    sub: `${who} ${r.outsiders.length > 1 ? "boivent" : "boit"} ${gulpsWord(SYNCHRO_OUT_GULPS)}`,
  };
}

function SynchroReveal() {
  const { game, mySlug, isHost, busy, act } = useGame();
  const s = game.synchro!;
  const r = s.history[s.index];
  if (!r) return null;
  const name = (slug: string) => cleanName(game.playersPublic.find((p) => p.slug === slug)?.name ?? slug);
  const order = Object.keys(r.words);
  const v = verdictLines(r, name);
  const last = s.index + 1 >= s.count;
  const at = verdictAt(order.length);
  return (
    <Screen
      actions={
        isHost ? (
          <Button disabled={busy} haptics="turn" onClick={() => act({ type: "synchroNext" })}>
            {last ? "Voir le bilan" : "Thème suivant"}
          </Button>
        ) : (
          <Waiting>L&apos;hôte enchaîne…</Waiting>
        )
      }
    >
      <TimerBar deadlineAt={game.timer?.deadlineAt} totalMs={SYNCHRO_REVEAL_MS} label={false} />
      <ThemeTitle />
      <div className="sy-grid">
        {order.map((slug, i) => {
          const word = r.words[slug];
          const fate = r.majority.includes(slug) ? "in" : "out";
          return (
            <div key={slug} className="sy-card sy-reveal" data-fate={fate} style={verdictDelay(at)}>
              <div className="sy-flip" style={flipAt(FLIP_START + i * FLIP_STEP)}>
                <div className="sy-face sy-back">
                  <span className="sy-mark" aria-hidden="true">?</span>
                  <span className="sy-name">{name(slug)}</span>
                </div>
                <div className="sy-face sy-front">
                  {word ? <span className="sy-word">{word}</span> : <span className="sy-word sy-blank">Rien écrit</span>}
                  <span className="sy-name">
                    {name(slug)}
                    {slug === mySlug && " (toi)"}
                  </span>
                  <span className="sr-only">{fate === "in" ? "dans la majorité" : "hors de la majorité"}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="sy-verdict" data-tone={v.tone} style={verdictDelay(at + 0.25)} role="status">
        <div className="sy-verdict-title">{v.title}</div>
        <div className="sy-verdict-sub">{v.sub}</div>
      </div>
    </Screen>
  );
}

function SynchroRecap() {
  const { game } = useGame();
  const s = game.synchro!;
  const name = (slug: string) => cleanName(game.playersPublic.find((p) => p.slug === slug)?.name ?? slug);
  return (
    <Screen actions={<NextRoundActions />}>
      <h2 className="sy-recap-title">Synchro</h2>
      <ol className="stagger mb-5 flex flex-col gap-2">
        {s.history.map((r, i) => {
          const top = r.noSync ? null : r.groups.filter((g) => g.slugs.length === r.groups[0].slugs.length);
          return (
            <li key={i} className="sy-row">
              <div className="sy-row-theme">{r.prompt}</div>
              <div className="sy-row-word">
                {top ? top.map((g) => g.label).join(" / ") : "Aucune synchro"}
                {top && <span className="sy-row-count"> · {r.majority.length} sur {Object.keys(r.words).length}</span>}
              </div>
              {r.outsiders.length > 0 && !r.noSync && (
                <div className="sy-row-out">Hors synchro : {joinNames(r.outsiders.map(name))}</div>
              )}
            </li>
          );
        })}
      </ol>
      <GulpList rows={sumGulps(game, (game.drinks ?? []).map((d) => ({ slug: d.slug, gulps: d.n })))} />
    </Screen>
  );
}

// Envoie le brouillon juste avant la fin du chrono (le serveur clôt
// ensuite pour les retardataires, sans mot).
function AutoSubmit({ draft }: { draft: string }) {
  const { game, act } = useGame();
  const deadline = game.timer?.deadlineAt;
  const draftRef = useRef(draft);
  useEffect(() => {
    draftRef.current = draft;
  });
  useEffect(() => {
    if (!deadline) return;
    const t = setTimeout(
      () => {
        const word = draftRef.current.trim();
        if (word) act({ type: "synchroWord", word });
      },
      Math.max(0, deadline - 1700 - serverNow())
    );
    return () => clearTimeout(t);
  }, [deadline, act]);
  return null;
}
