"use client";

import { useEffect, useRef } from "react";
import { playSound } from "@/lib/sound";
import { VOTE_MS } from "@/lib/vote/engine";
import { delay, drinksText, TOKEN_COLORS, useRevealOnce, VoteStamp, VoteToken, voteTimeline } from "../anim/VoteReveal";
import { useGame } from "../GameContext";
import { OptionCard } from "../ui/Form";
import { TimerBar, Waiting } from "../ui/Feedback";
import { Card, Kicker, Screen } from "../ui/Layout";
import { cleanName, PlayerRow, playerColor } from "../ui/Players";
import { GulpList, NextRoundActions, sumGulps } from "../ui/Results";
import { PictoChili, PictoPencil } from "../neon/Pictos";

export default function VoteScreen() {
  const { game, mySlug, busy, act, myVoteChoice } = useGame();
  const done = game.phase === "showdown";
  const v = game.vote!;
  const r = done ? game.lastResults! : null;
  const qui = (r?.voteMode ?? v.mode) === "qui";
  const responded = v.responded.includes(mySlug);
  // Carillon quand le résultat tombe (pas si on arrive déjà sur le résultat).
  const wasDone = useRef(done);
  useEffect(() => {
    if (done && !wasDone.current) playSound("vote");
    wasDone.current = done;
  }, [done]);
  const reveal = useRevealOnce(done);
  const waitingOn = game.playersPublic.filter((p) => !v.responded.includes(p.slug)).map((p) => cleanName(p.name));

  return (
    <Screen
      actions={
        done ? (
          <NextRoundActions />
        ) : responded ? (
          <Waiting>
            {waitingOn.length ? `On attend ${waitingOn.slice(0, 3).join(", ")}${waitingOn.length > 3 ? "…" : ""}` : "Dépouillement…"}
          </Waiting>
        ) : (
          <p className="text-center text-sm text-mute">Vote secret, résultat quand tout le monde a voté.</p>
        )
      }
    >
      <Kicker className="mb-2 text-center">
        {qui ? "Qui de nous…" : "Tu préfères…"}
        {v.spicy && (
          <span className="ml-1.5 rounded-full bg-danger/25 px-2 py-0.5 text-danger">
            18+ <PictoChili />
          </span>
        )}
        {v.custom && (
          <span className="ml-1.5 rounded-full bg-violet/25 px-2 py-0.5 text-violet">
            <PictoPencil /> De la table
          </span>
        )}
      </Kicker>
      {!done && (
        <div className="mb-4">
          <TimerBar deadlineAt={game.timer?.deadlineAt} totalMs={VOTE_MS} />
        </div>
      )}

      {qui ? (
        <>
          <Card className="mb-4 text-center">
            <h2
              className={`font-display font-bold leading-snug text-balance ${(v.prompt?.length ?? 0) > 80 ? "text-[1.25rem]" : "text-[1.5rem]"}`}
            >
              {quiBody(v.prompt)}
            </h2>
          </Card>
          {!done ? (
            <div className="flex flex-col gap-2">
              {game.playersPublic
                .filter((p) => p.slug !== mySlug)
                .map((p) => (
                  <PlayerRow
                    key={p.slug}
                    name={p.name}
                    slug={p.slug}
                    selected={myVoteChoice === p.slug}
                    dim={responded && myVoteChoice !== p.slug}
                    disabled={busy || responded}
                    onClick={() => act({ type: "vote", choice: p.slug })}
                    right={myVoteChoice === p.slug ? <span className="text-neon">✓</span> : undefined}
                  />
                ))}
            </div>
          ) : (
            <QuiResult reveal={reveal} />
          )}
        </>
      ) : !done ? (
        <div className="flex flex-col gap-3">
          <OptionCard selected={myVoteChoice === "A"} disabled={busy || responded} onClick={() => act({ type: "vote", choice: "A" })}>
            {v.question.promptA}
          </OptionCard>
          <div className="text-center font-display text-lg font-extrabold text-neon">OU</div>
          <OptionCard selected={myVoteChoice === "B"} disabled={busy || responded} onClick={() => act({ type: "vote", choice: "B" })}>
            {v.question.promptB}
          </OptionCard>
        </div>
      ) : (
        <TpResult reveal={reveal} />
      )}

      {done && (
        <div className="mt-5">
          <GulpList rows={sumGulps(game, (game.drinks ?? []).map((d) => ({ slug: d.slug, gulps: d.n })))} />
        </div>
      )}
    </Screen>
  );
}

// Le titre affiche déjà « Qui de nous… » : la question commence par la suite.
function quiBody(prompt?: string): string {
  const body = (prompt ?? "").replace(/^Qui de nous\s+/, "");
  return `…${body}`;
}

// Qui de nous : jetons (couleurs neutres, le vote est secret), barres et
// tampon sur le ou les plus désignés (animation #11).
function QuiResult({ reveal }: { reveal: boolean }) {
  const { game } = useGame();
  const tally = game.lastResults!.voteTally!;
  const total = Math.max(1, tally.reduce((a, t) => a + t.votes, 0));
  const tl = voteTimeline(tally.map((t) => t.votes));
  const top = tally[0]?.votes ?? 0;
  const losers = tally.filter((t) => top > 0 && t.votes === top).map((t) => cleanName(t.name));
  // Rang du premier jeton de chaque ligne (les jetons partent un par un).
  const first = tally.map((_, i) => tally.slice(0, i).reduce((a, t) => a + t.votes, 0));
  return (
    <div className={reveal ? "" : "an-vote-still"}>
      <div className="stagger flex flex-col gap-2">
        {tally.map((t, i) => (
          <div key={t.slug} className="cs-row relative" data-active={i === 0 && t.votes > 0}>
            <span className="an-vote-bar" aria-hidden="true">
              <span className="an-vote-fill" style={delay(tl.bar(i), { "--w": `${Math.round((t.votes / total) * 100)}%` })} />
            </span>
            <span className="relative flex-1 font-semibold">{cleanName(t.name)}</span>
            <div className="relative flex flex-wrap justify-end gap-1">
              {Array.from({ length: t.votes }).map((_, j) => {
                const n = first[i] + j;
                return <VoteToken key={j} k={n} color={TOKEN_COLORS[n % TOKEN_COLORS.length]} at={tl.tok(n)} rowsBelow={tally.length - i} rowH={64} />;
              })}
            </div>
            <span className="relative w-16 text-right font-display font-extrabold">
              <span className="an-vote-count" style={delay(tl.bar(i))}>
                {t.votes} voix
              </span>
            </span>
          </div>
        ))}
      </div>
      {losers.length > 0 && (
        <div className="an-vote-clip mt-4 flex justify-center">
          <VoteStamp at={tl.stamp}>{drinksText(losers, Math.min(5, top))}</VoteStamp>
        </div>
      )}
    </div>
  );
}

function TpResult({ reveal }: { reveal: boolean }) {
  const { game } = useGame();
  const r = game.lastResults!;
  const total = Math.max(1, (r.countA ?? 0) + (r.countB ?? 0));
  const sides = [
    { key: "A", label: r.promptA!, count: r.countA ?? 0 },
    { key: "B", label: r.promptB!, count: r.countB ?? 0 },
  ];
  // Animation #11 : votes publics, chaque jeton prend la couleur du votant.
  const tl = voteTimeline(sides.map((s) => s.count));
  const slugOf = (name: string) => game.playersPublic.find((p) => p.name === name)?.slug ?? name;
  let stamp = "";
  if (r.voteTie) stamp = "Égalité : tout le monde boit 1 !";
  else {
    const minor = (r.countA ?? 0) < (r.countB ?? 0) ? "A" : "B";
    const names = (r.voteEntries ?? []).filter((e) => e.choice === minor).map((e) => cleanName(e.name));
    if (names.length) stamp = drinksText(names, 2);
  }
  return (
    <div className={`flex flex-col gap-3 ${reveal ? "" : "an-vote-still"}`}>
      {sides.map((s, i) => {
        const pct = Math.round((s.count / total) * 100);
        const minority = !r.voteTie && s.count < total - s.count;
        const entries = (r.voteEntries ?? []).filter((e) => e.choice === s.key);
        const names = entries.map((e) => cleanName(e.name));
        return (
          <Card key={s.key} className={`relative ${minority ? "border-danger/50!" : ""}`}>
            <span className="an-vote-bar" aria-hidden="true">
              <span
                className={`an-vote-grow absolute inset-y-0 left-0 ${minority ? "bg-danger/15" : "bg-lime/12"}`}
                style={delay(tl.bar(i), { width: `${pct}%` })}
              />
            </span>
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold leading-snug">{s.label}</div>
                <div className="mt-1 text-sm text-mute">{names.join(", ") || "Personne"}</div>
                {entries.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {entries.map((e, j) => {
                      const n = (i ? sides[0].count : 0) + j;
                      return <VoteToken key={e.name} k={n} color={playerColor(slugOf(e.name))} at={tl.tok(n)} rowsBelow={sides.length - i} rowH={110} />;
                    })}
                  </div>
                )}
              </div>
              <div className="font-display text-2xl font-extrabold">
                <span className="an-vote-count" style={delay(tl.bar(i))}>
                  {pct}%
                </span>
              </div>
            </div>
          </Card>
        );
      })}
      {r.voteTie && <p className="text-center text-ink-2">Égalité parfaite : tout le monde trinque !</p>}
      {stamp && (
        <div className="an-vote-clip mt-1 flex justify-center">
          <VoteStamp at={tl.stamp}>{stamp}</VoteStamp>
        </div>
      )}
    </div>
  );
}
