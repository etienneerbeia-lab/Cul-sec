"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { casinoGameById } from "@/lib/casino/catalog";
import { roundTypeById } from "@/lib/game/roundTypes";
import type { GameState, PlayerPublic } from "@/lib/game/types";
import { useCountdown } from "../ui/Feedback";
import { cleanName, isBotName, playerColor } from "../ui/Players";
import { IconBot, IconCheck, IconPint } from "../neon/Neon";
import { GameIcon, gameTone } from "../neon/Pictos";

// Ce que la télé affiche pendant la partie : la question, qui a déjà joué,
// puis les révélations et qui boit. Tout vient de la vue « spectateur » du
// serveur : aucun secret (votes en cours, mains, imposteur) n'arrive ici.

const LETTERS = ["A", "B", "C", "D", "E", "F"];
const TONES = ["var(--nx-pink)", "var(--nx-cyan)", "var(--nx-amber)", "var(--nx-green)"];

export function TvStage({ game, away }: { game: GameState; away: string[] }) {
  const phase = game.phase;
  if (phase === "final") return <TvFinal game={game} />;
  if (game.universe === "casino") return <TvCasino game={game} />;
  if (phase === "roundIntro") return <TvIntro game={game} />;
  if (phase === "showdown") return <TvShowdown game={game} />;
  switch (phase) {
    case "vote":
      return <TvVote game={game} />;
    case "qcm":
      return <TvQcm game={game} />;
    case "memeCaption":
    case "memeVote":
      return <TvMeme game={game} />;
    case "undercoverClue":
    case "undercoverVote":
    case "undercoverGuess":
      return <TvUndercover game={game} />;
    default:
      return <TvTurns game={game} away={away} />;
  }
}

// ---------------------------------------------------------------------------
// Briques communes

export function Ring({
  name,
  slug,
  done,
  wait,
  out,
  turn,
}: {
  name: string;
  slug: string;
  done?: boolean;
  wait?: boolean;
  out?: boolean;
  turn?: boolean;
}) {
  const bot = isBotName(name);
  return (
    <div
      className="tv-ring"
      data-wait={wait || undefined}
      data-out={out || undefined}
      data-turn={turn || undefined}
      style={{ "--c": playerColor(slug) } as CSSProperties}
    >
      <i>{bot ? <IconBot /> : cleanName(name).charAt(0).toUpperCase()}</i>
      {done && (
        <b aria-label="a joué">
          <IconCheck />
        </b>
      )}
      <span>{cleanName(name)}</span>
    </div>
  );
}

// Qui a déjà répondu : les sous-bocks s'allument au fur et à mesure.
function Responders({ players, responded }: { players: PlayerPublic[]; responded: string[] }) {
  return (
    <div className="tv-rings">
      {players.map((p) => {
        const done = responded.includes(p.slug);
        return <Ring key={p.slug} name={p.name} slug={p.slug} done={done} wait={!done} />;
      })}
    </div>
  );
}

// Chrono : la durée totale est celle vue au premier affichage du délai.
function Timer({ deadlineAt, timerKey }: { deadlineAt: number | null | undefined; timerKey?: string }) {
  const remaining = useCountdown(deadlineAt);
  const [total, setTotal] = useState<{ key?: string; ms: number } | null>(null);
  if (remaining !== null && (total === null || total.key !== timerKey)) setTotal({ key: timerKey, ms: Math.max(remaining, 1000) });
  if (remaining === null || !total) return null;
  const secs = Math.ceil(remaining / 1000);
  const pct = Math.max(0, Math.min(100, (remaining / total.ms) * 100));
  return (
    <div className="tv-timer" data-urgent={secs <= 5}>
      <div className="tv-timer-track">
        <div style={{ width: `${pct}%` }} />
      </div>
      <span>{secs}</span>
    </div>
  );
}

function Board({ tone, compact, children }: { tone?: "cyan" | "amber" | "green"; compact?: boolean; children: ReactNode }) {
  return (
    <div className="tv-board" data-tone={tone} data-compact={compact || undefined}>
      {children}
    </div>
  );
}

function Drinks({ game }: { game: GameState }) {
  const drinks = game.drinks ?? [];
  if (!drinks.length) return <p className="tv-sub">Personne ne boit cette manche. Santé quand même.</p>;
  // Un joueur peut boire plusieurs fois dans la manche : on regroupe.
  const total = new Map<string, { name: string; n: number; why: string[] }>();
  drinks.forEach((d) => {
    const e = total.get(d.slug) ?? { name: d.name, n: 0, why: [] };
    e.n += d.n;
    if (d.why && !e.why.includes(d.why)) e.why.push(d.why);
    total.set(d.slug, e);
  });
  return (
    <div className="tv-drinks">
      {[...total.entries()]
        .sort((a, b) => b[1].n - a[1].n)
        .map(([slug, e], i) => (
          <div key={slug} className="tv-drink" style={{ animationDelay: `${0.15 * i}s` }}>
            <IconPint />
            <strong>{cleanName(e.name)}</strong>
            <span>
              {e.n} gorgée{e.n > 1 ? "s" : ""}
            </span>
            {e.why[0] && <em>{e.why[0]}</em>}
          </div>
        ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Intro de manche

function TvIntro({ game }: { game: GameState }) {
  const rt = game.roundTypeId ? roundTypeById(game.roundTypeId) : null;
  if (!rt) return null;
  return (
    <div className="tv-intro" key={game.round}>
      <div className="tv-kick">
        Manche {game.round}
        {game.totalRounds ? ` sur ${game.totalRounds}` : ""}
      </div>
      <div className="tv-icon" aria-hidden="true" style={{ color: gameTone(rt.id) }}>
        <GameIcon id={rt.id} fallback={rt.icon} />
      </div>
      <h1>{rt.label}</h1>
      <p className="nx-script m-0">{rt.tagline}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tu préfères / Qui de nous

function TvVote({ game }: { game: GameState }) {
  const v = game.vote;
  if (!v) return <TvTurns game={game} away={[]} />;
  const qui = v.mode === "qui";
  return (
    <Board>
      {!qui && <div className="tv-kick">Tu préfères…</div>}
      {qui ? (
        <h1 className="tv-q tv-q-lg">{v.prompt}</h1>
      ) : (
        <div className="tv-versus">
          <div className="tv-opt" style={{ "--c": TONES[0] } as CSSProperties}>
            {v.question.promptA}
          </div>
          <span className="tv-or">ou</span>
          <div className="tv-opt" style={{ "--c": TONES[1] } as CSSProperties}>
            {v.question.promptB}
          </div>
        </div>
      )}
      <p className="tv-sub">{qui ? "Votez pour un joueur sur votre téléphone. C'est secret." : "Votez sur votre téléphone. La minorité boit."}</p>
      <div className="tv-fill" />
      <Responders players={game.playersPublic} responded={v.responded} />
      <Timer deadlineAt={game.timer?.deadlineAt} timerKey={game.timer?.key} />
    </Board>
  );
}

function VoteResults({ game }: { game: GameState }) {
  const r = game.lastResults!;
  if (r.voteMode === "qui") {
    const tally = [...(r.voteTally ?? [])].sort((a, b) => b.votes - a.votes);
    const max = Math.max(1, ...tally.map((t) => t.votes));
    return (
      <>
        <h1 className="tv-q">{r.votePrompt}</h1>
        <div className="tv-opts">
          {tally.slice(0, 4).map((t, i) => (
            <div
              key={t.slug}
              className="tv-opt"
              data-on={t.votes === max && t.votes > 0}
              style={{ "--c": playerColor(t.slug) } as CSSProperties}
            >
              <div className="tv-bar" style={{ width: `${(t.votes / max) * 100}%`, animationDelay: `${0.12 * i}s` }} />
              <span>{cleanName(t.name)}</span>
              <span className="tv-count">
                {t.votes} vote{t.votes > 1 ? "s" : ""}
              </span>
            </div>
          ))}
        </div>
      </>
    );
  }
  const a = r.countA ?? 0;
  const b = r.countB ?? 0;
  const total = Math.max(1, a + b);
  const names = (c: "A" | "B") =>
    (r.voteEntries ?? [])
      .filter((e) => e.choice === c)
      .map((e) => cleanName(e.name))
      .join(", ");
  return (
    <>
      <div className="tv-kick">Tu préfères…</div>
      <div className="tv-opts">
        {(["A", "B"] as const).map((c, i) => {
          const n = c === "A" ? a : b;
          return (
            <div key={c} className="tv-opt" data-on={!r.voteTie && n === Math.max(a, b) && n > 0} style={{ "--c": TONES[i] } as CSSProperties}>
              <div className="tv-bar" style={{ width: `${(n / total) * 100}%`, animationDelay: `${0.2 * i}s` }} />
              <span>{c === "A" ? r.promptA : r.promptB}</span>
              <span className="tv-names">{names(c)}</span>
              <span className="tv-count">{n}</span>
            </div>
          );
        })}
      </div>
      {r.voteTie && <p className="tv-sub">Égalité parfaite.</p>}
    </>
  );
}

// ---------------------------------------------------------------------------
// Culture G

function TvQcm({ game }: { game: GameState }) {
  const q = game.qcm;
  if (!q) return null;
  const question = q.questions[Math.min(q.index, q.questions.length - 1)];
  if (q.stage === "champion" || q.stage === "done") return <QcmScores game={game} />;
  const reveal = q.stage === "reveal" && question.answerIdx !== undefined;
  const responded = Object.keys(q.answers);
  const pickers = (i: number) =>
    game.playersPublic
      .filter((p) => q.answers[p.slug]?.choice === i)
      .map((p) => cleanName(p.name))
      .join(", ");
  return (
    <Board tone="cyan">
      <div className="tv-kick">
        Question {q.index + 1} sur {q.questions.length} · {question.category}
      </div>
      <h1 className="tv-q">
        {question.flagEmoji ? `${question.flagEmoji} ` : ""}
        {question.prompt}
      </h1>
      <div className="tv-opts tv-2col">
        {question.choices.map((c, i) => {
          const right = reveal && i === question.answerIdx;
          return (
            <div
              key={i}
              className="tv-opt"
              data-on={right}
              data-off={reveal && !right}
              style={{ "--c": right ? "var(--nx-green)" : TONES[i % TONES.length] } as CSSProperties}
            >
              <span className="tv-letter">{LETTERS[i]}</span>
              <span>{c}</span>
              {reveal && <span className="tv-names">{pickers(i)}</span>}
            </div>
          );
        })}
      </div>
      <div className="tv-fill" />
      {q.stage === "ask" ? (
        <>
          <Responders players={game.playersPublic} responded={responded} />
          <Timer deadlineAt={game.timer?.deadlineAt} timerKey={game.timer?.key} />
        </>
      ) : (
        <p className="tv-sub">
          {(() => {
            const fastest = q.history[q.index]?.fastest;
            const p = game.playersPublic.find((pp) => pp.slug === fastest);
            return p ? `${cleanName(p.name)} a été le plus rapide.` : "Personne n'a trouvé.";
          })()}
        </p>
      )}
    </Board>
  );
}

function QcmScores({ game }: { game: GameState }) {
  const q = game.qcm!;
  const ranked = [...game.playersPublic].sort((a, b) => {
    const sa = q.scores[a.slug] ?? { correct: 0, ms: 0 };
    const sb = q.scores[b.slug] ?? { correct: 0, ms: 0 };
    return sb.correct - sa.correct || sa.ms - sb.ms;
  });
  const champion = game.playersPublic.find((p) => p.slug === q.champion);
  const best = Math.max(0, ...ranked.map((p) => q.scores[p.slug]?.correct ?? 0));
  return (
    <>
      <div className="tv-kick">Culture G · bonnes réponses</div>
      {champion && <h1 className="tv-q">{cleanName(champion.name)} est le cerveau de la table</h1>}
      <div className="tv-opts">
        {ranked.slice(0, 6).map((p, i) => {
          const s = q.scores[p.slug]?.correct ?? 0;
          return (
            <div key={p.slug} className="tv-opt" data-on={s === best && s > 0} style={{ "--c": playerColor(p.slug) } as CSSProperties}>
              <div className="tv-bar" style={{ width: `${(s / Math.max(1, q.questions.length)) * 100}%`, animationDelay: `${0.1 * i}s` }} />
              <span>{cleanName(p.name)}</span>
              <span className="tv-count">
                {s} / {q.questions.length}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Mèmes

function TvMeme({ game }: { game: GameState }) {
  const m = game.meme;
  if (!m) return null;
  const caption = game.phase === "memeCaption";
  const entries = m.voteOrder.filter((s) => m.captions[s]);
  return (
    <Board tone="amber">
      <div className="tv-kick">{caption ? "Écrivez la meilleure légende" : "Votez pour la plus drôle"}</div>
      {m.theme && <p className="tv-sub">Thème : {m.theme}</p>}
      <div className="tv-meme">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.template.url} alt="Le mème de la manche" />
        <div className="flex min-h-0 flex-col gap-4">
          {caption ? (
            <p className="tv-sub">Les légendes restent secrètes jusqu&apos;au vote.</p>
          ) : (
            <div className="tv-opts tv-captions">
              {entries.map((s, i) => (
                <div key={s} className="tv-opt" style={{ "--c": TONES[i % TONES.length] } as CSSProperties}>
                  <span className="tv-letter">{i + 1}</span>
                  <span>{m.captions[s]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Responders players={game.playersPublic} responded={caption ? m.captionResponded : m.voteResponded} />
      <Timer deadlineAt={game.timer?.deadlineAt} timerKey={game.timer?.key} />
    </Board>
  );
}

function MemeResults({ game }: { game: GameState }) {
  const r = game.lastResults!;
  const tallies = [...(r.memeTallies ?? [])].sort((a, b) => b.votes - a.votes);
  const max = Math.max(1, ...tallies.map((t) => t.votes));
  return (
    <>
      <div className="tv-kick">Les légendes</div>
      <div className="tv-meme">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {r.memeUrl && <img src={r.memeUrl} alt="Le mème de la manche" />}
        <div className="tv-opts tv-captions content-start">
          {tallies.map((t, i) => (
            <div key={t.slug} className="tv-opt" data-on={t.votes === max && t.votes > 0} style={{ "--c": playerColor(t.slug) } as CSSProperties}>
              <div className="tv-bar" style={{ width: `${(t.votes / max) * 100}%`, animationDelay: `${0.12 * i}s` }} />
              <span>
                « {t.caption} » <span className="tv-names ml-2!">{cleanName(t.name)}</span>
              </span>
              <span className="tv-count">{t.votes}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Undercover

function TvUndercover({ game }: { game: GameState }) {
  const u = game.undercover;
  if (!u) return null;
  const phase = game.phase;
  const current = u.clueOrder[u.cluePointer];
  const cycleClues = u.clues.filter((c) => c.cycle === u.cycle);
  const inGame = game.playersPublic.filter((p) => u.remainingSlugs.includes(p.slug) || u.eliminatedSlugs.includes(p.slug));
  const title =
    phase === "undercoverClue"
      ? (() => {
          const p = game.playersPublic.find((pp) => pp.slug === current);
          return p ? `${cleanName(p.name)} donne un indice` : "Les indices";
        })()
      : phase === "undercoverVote"
        ? "Qui est l'imposteur ?"
        : "Mister White tente de deviner le mot";
  return (
    <Board tone="green">
      <div className="tv-kick">Undercover · tour {u.cycle + 1}</div>
      <h1 className="tv-q">{title}</h1>
      <div className="tv-clues">
        {cycleClues.map((c) => (
          <div key={`${c.slug}:${c.cycle}`} className="tv-clue" style={{ "--c": playerColor(c.slug) } as CSSProperties}>
            <span>{cleanName(c.name)}</span>
            <strong>{c.text}</strong>
          </div>
        ))}
      </div>
      <div className="tv-fill" />
      <div className="tv-rings">
        {inGame.map((p) => (
          <Ring
            key={p.slug}
            name={p.name}
            slug={p.slug}
            out={u.eliminatedSlugs.includes(p.slug)}
            turn={phase === "undercoverClue" && p.slug === current}
            done={phase === "undercoverVote" && u.voteResponded.includes(p.slug)}
          />
        ))}
      </div>
      <Timer deadlineAt={game.timer?.deadlineAt} timerKey={game.timer?.key} />
    </Board>
  );
}

const UNDERCOVER_OUTCOME: Record<string, string> = {
  caught_correct_guess: "Démasqué, mais il a trouvé le mot. Personne ne boit.",
  caught_wrong_guess: "Démasqué, et il s'est trompé de mot.",
  caught_direct: "L'imposteur est démasqué.",
  survived: "L'imposteur s'en sort. Tous les autres boivent.",
};

function UndercoverResults({ game }: { game: GameState }) {
  const r = game.lastResults!;
  return (
    <>
      <div className="tv-kick">Undercover · révélation</div>
      <h1 className="tv-q">
        {r.undercoverImpostorName ? `${cleanName(r.undercoverImpostorName)} était ${r.undercoverIsMisterWhite ? "Mister White" : "l'imposteur"}` : "Révélation"}
      </h1>
      <div className="tv-versus">
        <div className="tv-opt" style={{ "--c": TONES[3] } as CSSProperties}>
          <span className="tv-kick">Le mot</span>
          {r.undercoverWord}
        </div>
        <span className="tv-or">vs</span>
        <div className="tv-opt" style={{ "--c": TONES[0] } as CSSProperties}>
          <span className="tv-kick">{r.undercoverIsMisterWhite && r.undercoverGuessText ? "Il a proposé" : "Son mot"}</span>
          {r.undercoverIsMisterWhite ? (r.undercoverGuessText ?? "Aucun, il bluffait") : r.undercoverImpostorWord}
        </div>
      </div>
      {r.undercoverOutcome && <p className="tv-sub">{UNDERCOVER_OUTCOME[r.undercoverOutcome]}</p>}
    </>
  );
}

// ---------------------------------------------------------------------------
// Jeux au tour par tour (cartes, dés, tir, réflexe…) : le détail se joue
// sur les téléphones, la télé montre à qui c'est le tour.

function currentTurn(game: GameState): string | null {
  if (game.highlow) return game.highlow.order[game.highlow.pointer] ?? null;
  if (game.dice421) return game.dice421.current?.slug ?? game.dice421.order[game.dice421.pointer] ?? null;
  if (game.archery) return game.playersPublic[game.archery.playerIdx]?.slug ?? null;
  if (game.blackjack?.stage === "playerTurns") return game.blackjack.players[game.blackjack.turnPointer]?.slug ?? null;
  if (game.phase === "betting" && game.turnIdx !== undefined) return game.playersPublic[game.turnIdx]?.slug ?? null;
  return null;
}

function TvTurns({ game, away }: { game: GameState; away: string[] }) {
  const rt = game.roundTypeId ? roundTypeById(game.roundTypeId) : null;
  const turn = currentTurn(game);
  const player = game.playersPublic.find((p) => p.slug === turn);
  const duel = game.duel ? [game.duel.a, game.duel.b] : null;
  let title = "Ça se joue sur vos téléphones";
  if (player) title = `Au tour de ${cleanName(player.name)}`;
  else if (duel) {
    const [a, b] = duel.map((s) => cleanName(game.playersPublic.find((p) => p.slug === s)?.name ?? "?"));
    title = `${a} contre ${b}`;
  } else if (game.reflex) title = game.reflex.stage === "wait" ? "Attendez le vert…" : `Coup ${game.reflex.coup + 1} sur ${game.reflex.coups}`;
  return (
    <Board>
      <div className="tv-kick">{rt?.label}</div>
      <h1 className="tv-q tv-q-lg">{title}</h1>
      {rt && <p className="tv-sub">{rt.tagline}</p>}
      <div className="tv-fill" />
      {game.highlow && (
        <div className="flex items-center gap-8">
          <PlayingCard card={game.highlow.current} />
          {game.highlow.pile > 1 && (
            <p className="tv-sub">{game.highlow.pile} cartes sur la pile : une erreur et on boit toute la série.</p>
          )}
        </div>
      )}
      {game.dice421?.current && (
        <div className="tv-dice tv-dice-lg">
          {game.dice421.current.dice.map((d, i) => (
            <Die key={i} n={d} />
          ))}
          <p className="tv-sub">Lancer {game.dice421.current.throws} sur 3</p>
        </div>
      )}
      <div className="tv-fill" />
      <div className="tv-rings">
        {game.playersPublic.map((p) => (
          <Ring
            key={p.slug}
            name={p.name}
            slug={p.slug}
            turn={p.slug === turn || !!duel?.includes(p.slug)}
            wait={away.includes(p.slug) || (game.phase === "betting" && p.folded)}
          />
        ))}
      </div>
      <Timer deadlineAt={game.timer?.deadlineAt} timerKey={game.timer?.key} />
    </Board>
  );
}

// ---------------------------------------------------------------------------
// Fin de manche : révélation propre au jeu, puis qui boit.

function TvShowdown({ game }: { game: GameState }) {
  const r = game.lastResults;
  const rt = game.roundTypeId ? roundTypeById(game.roundTypeId) : null;
  let reveal: ReactNode = null;
  if (r?.type === "vote") reveal = <VoteResults game={game} />;
  else if (r?.type === "meme") reveal = <MemeResults game={game} />;
  else if (r?.type === "undercover") reveal = <UndercoverResults game={game} />;
  else if (game.qcm) reveal = <QcmScores game={game} />;
  else if (r?.archeryRanking?.length) reveal = <ArcheryResults game={game} />;
  else if (game.dice421?.finished.length) reveal = <DiceResults game={game} />;
  else
    // Pas de révélation propre à ce jeu : « Qui boit » prend toute la place.
    return (
      <Board tone="amber">
        <div className="tv-kick">{rt?.label} · fin de la manche</div>
        <h1 className="tv-q tv-q-lg">Qui boit ?</h1>
        <div className="tv-fill" />
        <div className="tv-drinks-lg">
          <Drinks game={game} />
        </div>
        <div className="tv-fill" />
      </Board>
    );
  return (
    <>
      <Board tone="amber" compact>
        {reveal}
      </Board>
      <section className="tv-drinkbar">
        <h2 className="tv-h">Qui boit</h2>
        <Drinks game={game} />
      </section>
    </>
  );
}

function ArcheryResults({ game }: { game: GameState }) {
  const ranking = game.lastResults!.archeryRanking!;
  const max = Math.max(1, ...ranking.map((e) => e.totalScore));
  return (
    <>
      <div className="tv-kick">Tir à l&apos;arc · points</div>
      <div className="tv-opts">
        {ranking.slice(0, 6).map((e, i) => (
          <div key={e.slug} className="tv-opt" data-on={e.rank === 1} style={{ "--c": playerColor(e.slug) } as CSSProperties}>
            <div className="tv-bar" style={{ width: `${(e.totalScore / max) * 100}%`, animationDelay: `${0.1 * i}s` }} />
            <span className="tv-letter">{e.rank}</span>
            <span>{cleanName(e.name)}</span>
            <span className="tv-count">{e.totalScore} pts</span>
          </div>
        ))}
      </div>
    </>
  );
}

function DiceResults({ game }: { game: GameState }) {
  const rolls = game.dice421!.finished;
  // Le tube s'allume sur ceux qui boivent.
  const lowest = new Set((game.drinks ?? []).map((d) => d.slug));
  return (
    <>
      <div className="tv-kick">421 · les lancers</div>
      <div className="tv-opts tv-2col">
        {rolls.map((r) => (
          <div key={r.slug} className="tv-opt" data-on={lowest.has(r.slug)} style={{ "--c": playerColor(r.slug) } as CSSProperties}>
            <span>{cleanName(r.name)}</span>
            <span className="tv-dice">
              {r.dice.map((d, i) => (
                <Die key={i} n={d} />
              ))}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

// Dé dessiné (points), pour la télé.
const PIPS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
};
function Die({ n }: { n: number }) {
  return (
    <svg className="tv-die" viewBox="0 0 100 100" role="img" aria-label={String(n)}>
      <rect x="4" y="4" width="92" height="92" rx="20" fill="none" stroke="currentColor" strokeWidth="6" />
      {(PIPS[n] ?? []).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" fill="currentColor" />
      ))}
    </svg>
  );
}

// Carte à jouer en néon (Plus ou Moins).
const VALUES: Record<number, string> = { 11: "V", 12: "D", 13: "R", 14: "A" };
function PlayingCard({ card }: { card: { value: number; suit: { sym: string; color: string } } }) {
  return (
    <div className="tv-card" data-red={card.suit.color === "red"} aria-label={`${VALUES[card.value] ?? card.value} ${card.suit.sym}`}>
      <span>{VALUES[card.value] ?? card.value}</span>
      <span>{card.suit.sym}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fin de soirée : podium et cul sec.

function TvFinal({ game }: { game: GameState }) {
  const casino = game.universe === "casino";
  if (casino) return <TvCasinoFinal game={game} />;
  const ranked = [...game.playersPublic].sort((a, b) => b.gulpsTotal - a.gulpsTotal);
  const rule = game.culSecRule ?? "last";
  const max = ranked[0]?.gulpsTotal ?? 0;
  const mostDrunk = ranked.filter((p) => p.gulpsTotal === max);
  const sober = [...game.playersPublic].sort((a, b) => a.gulpsTotal - b.gulpsTotal)[0];
  const target = game.playersPublic.find((p) => p.slug === game.culSecTargetSlug);
  let title: string;
  let sub: string;
  if (ranked.length <= 1) {
    title = "Partie terminée";
    sub = `${max} gorgée${max > 1 ? "s" : ""} au compteur. Santé !`;
  } else if (rule === "last") {
    title = `${mostDrunk.map((p) => cleanName(p.name)).join(" & ")} : cul sec !`;
    sub = mostDrunk.length > 1 ? "Ex æquo en tête des gorgées, ils finissent sur un cul sec." : "Le plus arrosé de la soirée finit sur un cul sec.";
  } else if (target) {
    title = `${cleanName(target.name)} : cul sec !`;
    sub = `Désigné par ${cleanName(sober.name)}, le plus sobre de la soirée.`;
  } else {
    title = `${cleanName(sober.name)} choisit`;
    sub = "Le plus sobre désigne sur son téléphone qui boit le cul sec final.";
  }
  // Podium : 2e, 1er, 3e (le 1er = le plus de gorgées).
  const podium = [ranked[1], ranked[0], ranked[2]];
  const heights = ["7em", "10em", "5em"];
  return (
    <Board>
      <div className="tv-kick">Fin de la soirée</div>
      <h1 className="tv-q tv-q-lg">{title}</h1>
      <p className="tv-sub">{sub}</p>
      <div className="tv-podium">
        {podium.map((p, i) =>
          p ? (
            <div key={p.slug} className="tv-step-col" style={{ "--c": playerColor(p.slug), animationDelay: `${[0.6, 1.1, 0.2][i]}s` } as CSSProperties}>
              <Ring name={p.name} slug={p.slug} />
              <div className="tv-block" style={{ height: heights[i] }}>
                {p.gulpsTotal}
                <small>gorgée{p.gulpsTotal > 1 ? "s" : ""}</small>
              </div>
            </div>
          ) : null
        )}
      </div>
    </Board>
  );
}

// ---------------------------------------------------------------------------
// Univers Chill (casino) : la table se joue sur les téléphones, la télé
// montre le jeu, le tapis de chacun et à qui c'est le tour.

function TvCasino({ game }: { game: GameState }) {
  const cg = game.casinoGameId ? casinoGameById(game.casinoGameId) : null;
  return (
    <Board tone="cyan">
      <div className="tv-kick">Chill</div>
      <h1 className="tv-q tv-q-lg">
        {cg && (
          <span className="tv-inline-ico" style={{ color: gameTone(cg.id) }}>
            <GameIcon id={cg.id} fallback={cg.icon} />
          </span>
        )}{" "}
        {cg?.label}
      </h1>
      {cg && <p className="tv-sub">{cg.tagline}</p>}
      <div className="tv-fill" />
      <div className="tv-rings">
        {game.playersPublic.map((p) => (
          <Ring key={p.slug} name={p.name} slug={p.slug} out={(game.chips?.stacks[p.slug] ?? 1) <= 0} />
        ))}
      </div>
      <Timer deadlineAt={game.timer?.deadlineAt} timerKey={game.timer?.key} />
    </Board>
  );
}

function TvCasinoFinal({ game }: { game: GameState }) {
  const ranking = game.casinoRanking ?? [];
  const winner = ranking.find((r) => r.rank === 1);
  return (
    <Board tone="cyan">
      <div className="tv-kick">Fin de la partie</div>
      <h1 className="tv-q tv-q-lg">{winner ? `${cleanName(winner.name)} rafle la table` : "Partie terminée"}</h1>
      <div className="tv-opts">
        {ranking.slice(0, 6).map((r, i) => (
          <div key={r.slug} className="tv-opt" data-on={r.rank === 1} data-off={r.busted} style={{ "--c": playerColor(r.slug) } as CSSProperties}>
            <span className="tv-letter">{r.rank}</span>
            <span>{cleanName(r.name)}</span>
            <span className="tv-count" style={{ animationDelay: `${0.1 * i}s` }}>
              {r.stack}
            </span>
          </div>
        ))}
      </div>
    </Board>
  );
}
