"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import qrcode from "qrcode-generator";
import { apiGet, apiPost } from "@/lib/api-client";
import { syncClock } from "@/lib/clock";
import { casinoGameById } from "@/lib/casino/catalog";
import { formatChips } from "@/lib/chips/format";
import { roundTypeById } from "@/lib/game/roundTypes";
import type { GameState, Player } from "@/lib/game/types";
import { Button } from "../ui/Button";
import { TextField } from "../ui/Form";
import { cleanName, playerColor } from "../ui/Players";
import { useBarScene } from "../neon/Neon";
import { Ring, TvStage } from "./TvStage";

// Écran TV : la télé (ou un ordi) affiche la partie en grand pendant que
// les téléphones servent de manettes. Elle n'a pas de session : elle ne
// joue pas, ne compte pas comme joueur et ne peut rien modifier.

const POLL_MS = 1200;
const CODE_KEY = "cs:tv-code";

export interface TvState {
  v: number;
  serverNow: number;
  code: string;
  players: Player[];
  hostSlug: string;
  game: GameState;
  away?: string[];
}

function storedCode(): string {
  if (typeof window === "undefined") return "";
  const fromUrl = new URLSearchParams(window.location.search).get("code");
  if (fromUrl) return fromUrl.toUpperCase().slice(0, 4);
  try {
    return localStorage.getItem(CODE_KEY) ?? "";
  } catch {
    return "";
  }
}

function remember(code: string) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code);
    else localStorage.removeItem(CODE_KEY);
  } catch {
    // navigation privée : la télé oubliera le salon au rechargement
  }
}

export default function TvApp() {
  useBarScene();
  // Rendu uniquement côté navigateur (voir TvClient) : localStorage est lisible.
  const [code, setCode] = useState(storedCode);
  const [state, setState] = useState<TvState | null>(null);
  const [error, setError] = useState("");
  const versionRef = useRef(0);

  const leave = useCallback((message = "") => {
    remember("");
    versionRef.current = 0;
    setState(null);
    setCode("");
    setError(message);
  }, []);

  useEffect(() => {
    if (!code) return;
    let stop = false;
    const poll = async () => {
      try {
        const startedAt = Date.now();
        const data = await apiGet<TvState>(`/api/tv/${code}`);
        if (stop) return;
        syncClock(data.serverNow, startedAt);
        if (data.v < versionRef.current) return;
        versionRef.current = data.v;
        setState(data);
      } catch (e) {
        if (!stop && (e as Error).message === "Code introuvable.") leave("Ce salon n'existe plus. Ouvres-en un nouveau.");
        // sinon : coupure passagère, on réessaie au prochain tour
      }
    };
    poll();
    const id = setInterval(() => {
      if (!document.hidden) poll();
    }, POLL_MS);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [code, leave]);

  useWakeLock(!!code);

  const open = (c: string) => {
    remember(c);
    versionRef.current = 0;
    setError("");
    setState(null);
    setCode(c);
  };

  if (!code) return <TvHome onOpen={open} error={error} setError={setError} />;
  if (!state) {
    return (
      <div className="tv" data-wide="true">
        <div className="tv-home">
          <p className="tv-home-lead">Connexion au salon {code}…</p>
        </div>
      </div>
    );
  }
  return <TvRoom state={state} onLeave={() => leave()} />;
}

// ---------------------------------------------------------------------------
// Accueil de l'écran TV : ouvrir un salon ici, ou afficher un salon existant.

function TvHome({ onOpen, error, setError }: { onOpen: (code: string) => void; error: string; setError: (e: string) => void }) {
  const [mode, setMode] = useState<"choose" | "code">("choose");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const create = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await apiPost<{ code: string }>("/api/tv");
      onOpen(data.code);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="tv" data-wide="true">
      <div className="tv-home">
        <div className="nx-plate">
          <h1 className="nx-logo nx-on-1 m-0">
            Cul<span className="nx-dot" aria-label="-" role="img" />Sec
          </h1>
          <p className="nx-script nx-on-2 mt-1 mb-0">écran TV</p>
        </div>
        <p className="tv-home-lead">
          La télé affiche la partie en grand. Chacun joue sur son téléphone, la télé ne compte pas comme un joueur.
        </p>
        {mode === "choose" ? (
          <div className="tv-home-actions">
            <Button className="nx-tube" block={false} disabled={busy} onClick={create} autoFocus>
              {busy ? "Ouverture…" : "Ouvrir un salon sur la télé"}
            </Button>
            <Button variant="secondary" className="nx-tube nx-cyan" block={false} onClick={() => setMode("code")}>
              Afficher un salon existant
            </Button>
          </div>
        ) : (
          <form
            className="tv-home-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (code.length === 4) onOpen(code);
            }}
          >
            <TextField
              value={code}
              maxLength={4}
              placeholder="ABCD"
              aria-label="Code du salon"
              autoCapitalize="characters"
              autoFocus
              onChange={(e) => {
                setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                setError("");
              }}
            />
            <Button type="submit" className="nx-tube nx-cyan" block={false} disabled={code.length !== 4}>
              Afficher
            </Button>
          </form>
        )}
        {error && <p className="tv-err">{error}</p>}
        {mode === "code" && (
          <button type="button" className="tv-back" onClick={() => setMode("choose")}>
            Retour
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Salon affiché : avant la partie (code + QR), puis la partie en grand.

function TvRoom({ state, onLeave }: { state: TvState; onLeave: () => void }) {
  const { game, code } = state;
  const joinUrl = useJoinUrl(code);
  const phase = game.phase;

  if (phase === "lobby") {
    return (
      <div className="tv" data-wide="true">
        <TvTop code={code} joinUrl={joinUrl} onLeave={onLeave} hideJoin />
        <TvLobby state={state} joinUrl={joinUrl} />
      </div>
    );
  }

  const casino = game.universe === "casino";
  const rt = !casino && game.roundTypeId ? roundTypeById(game.roundTypeId) : null;
  const cg = casino && game.casinoGameId ? casinoGameById(game.casinoGameId) : null;
  const round =
    phase === "final" ? (
      <span className="tv-round">Fin de la partie</span>
    ) : cg ? (
      <span className="tv-round">
        {cg.label} <small>Chill</small>
      </span>
    ) : rt ? (
      <span className="tv-round">
        <small>
          Manche {game.round}
          {game.totalRounds ? ` / ${game.totalRounds}` : ""}
        </small>
        {phase !== "roundIntro" && rt.label}
      </span>
    ) : null;

  return (
    <div className="tv">
      <TvTop code={code} joinUrl={joinUrl} onLeave={onLeave} round={round} />
      <main className="tv-stage">
        <TvStage game={game} away={state.away ?? []} />
      </main>
      <aside className="tv-side">
        <TvRanking game={game} />
        <div className="tv-side-join">
          <Qr text={joinUrl} />
          <span>
            Tu arrives ? Scanne, ou tape le code <strong className="text-white">{code}</strong>. Tu joues dès la manche suivante.
          </span>
        </div>
      </aside>
    </div>
  );
}

function TvTop({
  code,
  joinUrl,
  round,
  hideJoin = false,
  onLeave,
}: {
  code: string;
  joinUrl: string;
  round?: React.ReactNode;
  hideJoin?: boolean;
  onLeave: () => void;
}) {
  const host = joinUrl.replace(/^https?:\/\//, "").replace(/\/\?.*$/, "");
  return (
    <header className="tv-top">
      <span className="tv-brand">
        Cul<span className="nx-dot" aria-label="-" role="img" />Sec
      </span>
      {round}
      {!hideJoin && (
        <span className="tv-join">
          {host} · code <b>{code}</b>
        </span>
      )}
      <span className="tv-tools" style={hideJoin ? { marginLeft: "auto" } : undefined}>
        <FullscreenButton />
        <button type="button" className="tv-tool" aria-label="Fermer l'écran TV" title="Fermer l'écran TV" onClick={onLeave}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </span>
    </header>
  );
}

function TvLobby({ state, joinUrl }: { state: TvState; joinUrl: string }) {
  const humans = state.players.filter((p) => !p.left);
  const host = humans.find((p) => p.slug === state.hostSlug);
  const site = joinUrl.replace(/^https?:\/\//, "").replace(/\/\?.*$/, "");
  return (
    <section className="tv-lobby">
      <div className="tv-lobby-sign">
        <p className="tv-step">
          Sur ton téléphone, ouvre <span className="tv-url">{site}</span> et tape le code
        </p>
        <div className="tv-bigcode nx-on-1" aria-label={`Code ${state.code.split("").join(" ")}`}>
          {state.code}
        </div>
        <p className="tv-step">
          {humans.length === 0 ? (
            <>
              Le premier arrivé devient <strong>l&apos;hôte</strong> : il règle la partie et la lance depuis son téléphone.
            </>
          ) : host ? (
            <>
              <strong>{cleanName(host.name)}</strong> règle la partie et la lance depuis son téléphone.
            </>
          ) : (
            <>L&apos;hôte lance la partie depuis son téléphone.</>
          )}
        </p>
      </div>
      <div className="tv-qr-frame nx-on-2">
        <Qr text={joinUrl} />
        <p>ou scanne-moi</p>
      </div>
      <div className="tv-lobby-players">
        <h2 className="tv-h">
          {humans.length === 0 ? "On attend les joueurs" : "Au comptoir"}
          <small>
            {humans.length} joueur{humans.length > 1 ? "s" : ""}
          </small>
        </h2>
        {humans.length > 0 && (
          <div className="tv-rings">
            {humans.map((p) => (
              <Ring key={p.slug} name={p.name} slug={p.slug} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// Classement en continu : gorgées en Soirée, jetons en Chill.
function TvRanking({ game }: { game: GameState }) {
  const casino = game.universe === "casino";
  const cg = casino && game.casinoGameId ? casinoGameById(game.casinoGameId) : null;
  const value = (slug: string) => (casino ? (game.chips?.stacks[slug] ?? 0) : (game.playersPublic.find((p) => p.slug === slug)?.gulpsTotal ?? 0));
  const ranked = [...game.playersPublic].sort((a, b) => value(b.slug) - value(a.slug));
  const top = ranked.length > 1 ? value(ranked[0].slug) : null;
  return (
    <>
      <h2 className="tv-h">{casino ? "Les tapis" : "Qui a le plus bu"}</h2>
      <ol className="tv-rank m-0 list-none p-0">
        {ranked.map((p, i) => (
          <li
            key={p.slug}
            className="tv-rank-row"
            data-top={top !== null && top > 0 && value(p.slug) === top}
            style={{ "--c": playerColor(p.slug) } as CSSProperties}
          >
            <span className="tv-pos">{i + 1}</span>
            <span className="tv-dot" />
            <span className="tv-who">{cleanName(p.name)}</span>
            <span className="tv-val">
              {casino ? (
                formatChips(value(p.slug), cg?.unit)
              ) : (
                <>
                  {value(p.slug)}
                  <small>gorgée{value(p.slug) > 1 ? "s" : ""}</small>
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

// ---------------------------------------------------------------------------
// Utilitaires

function useJoinUrl(code: string): string {
  return `${window.location.origin}/?code=${code}`;
}

// QR code en SVG (modules nets à toutes les tailles). Le lien ouvre
// l'accueil du téléphone avec le code déjà rempli.
export function Qr({ text, className = "tv-qr" }: { text: string; className?: string }) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return (
    <span className={className} role="img" aria-label={`QR code pour rejoindre : ${text}`}>
      <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" aria-hidden="true">
        <path d={d} fill="#0a0512" />
      </svg>
    </span>
  );
}

// Garde l'écran allumé tant qu'un salon est affiché (si le navigateur le permet).
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let stop = false;
    const request = async () => {
      try {
        lock = await navigator.wakeLock.request("screen");
        if (stop) lock.release();
      } catch {
        // refusé (onglet en arrière-plan, économie d'énergie) : tant pis
      }
    };
    request();
    const onVisible = () => {
      if (!document.hidden) request();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stop = true;
      document.removeEventListener("visibilitychange", onVisible);
      lock?.release().catch(() => {});
    };
  }, [on]);
}

function FullscreenButton() {
  const [full, setFull] = useState(false);
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const toggle = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  const label = full ? "Quitter le plein écran" : "Plein écran";
  return (
    <button type="button" className="tv-tool" aria-label={label} title={label} onClick={toggle}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {full ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
      </svg>
    </button>
  );
}
