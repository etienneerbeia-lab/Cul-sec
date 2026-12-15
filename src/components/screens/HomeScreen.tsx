"use client";

import { useState, type CSSProperties } from "react";
import { Button } from "../ui/Button";
import { TextField } from "../ui/Form";
import { Note, Screen } from "../ui/Layout";
import { IconDice, IconPint, IconTrophy, useBarScene } from "../neon/Neon";

const NAME_KEY = "cs:name";

function readStored(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

// Code passé dans l'URL (lien d'invitation : /?code=ABCD).
function codeFromUrl(): string {
  if (typeof window === "undefined") return "";
  return (new URLSearchParams(window.location.search).get("code") ?? "").toUpperCase().slice(0, 4);
}

export default function HomeScreen({
  onCreate,
  onJoin,
  busy,
  error,
  clearError,
}: {
  onCreate: (name: string) => void;
  onJoin: (name: string, code: string) => void;
  busy: boolean;
  error: string;
  clearError: () => void;
}) {
  const [code, setCode] = useState(codeFromUrl);
  const [mode, setMode] = useState<"choose" | "create" | "join">(() => (codeFromUrl() ? "join" : "choose"));
  const [name, setName] = useState(() => readStored(NAME_KEY));
  useBarScene();

  const remember = (n: string) => {
    try {
      localStorage.setItem(NAME_KEY, n);
    } catch {
      // stockage indisponible (navigation privée)
    }
  };
  const canSubmit = name.trim().length > 0 && (mode === "create" || code.trim().length === 4);
  const submit = () => {
    if (!canSubmit || busy) return;
    remember(name.trim());
    if (mode === "create") onCreate(name.trim());
    else onJoin(name.trim(), code);
  };

  if (mode === "choose") {
    return (
      <Screen
        actions={
          <>
            <Button className="nx-tube" onClick={() => setMode("create")}>
              Ouvrir un salon
            </Button>
            <Button variant="secondary" className="nx-tube nx-cyan" onClick={() => setMode("join")}>
              J&apos;ai un code
            </Button>
          </>
        }
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-7 py-6 text-center">
          <div className="nx-plate w-full">
            <h1 className="nx-logo nx-on-1 m-0">
              Cul<span className="nx-dot" aria-label="-" role="img" />Sec
            </h1>
            <p className="nx-script nx-on-2 mt-1 mb-0">bar à jeux</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <span className="nx-open nx-on-3">OUVERT</span>
            <p className="m-0 max-w-[30ch] text-[1.05rem] leading-snug text-ink-2">
              Les jeux à boire de la soirée, chacun sur son téléphone.
            </p>
          </div>
          <div className="nx-points w-full max-w-[34ch]">
            {POINTS.map(({ Icon, color, text }) => (
              <div key={text} className="nx-point" style={{ "--c": color } as CSSProperties}>
                <Icon />
                <span>{text}</span>
              </div>
            ))}
          </div>
          {/* Écran TV : la télé ou l'ordi affiche la partie, les téléphones jouent. */}
          <a href="/tv" className="inline-flex min-h-11 items-center text-[0.95rem] font-semibold text-cyan underline decoration-cyan/50 underline-offset-4">
            Une télé ? Mets la partie sur grand écran
          </a>
          <p className="m-0 text-[0.8rem] text-mute">À consommer avec modération. Buvez de l&apos;eau entre deux manches.</p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen
      actions={
        <>
          <Button className={`nx-tube ${mode === "join" ? "nx-cyan" : ""}`} disabled={!canSubmit || busy} onClick={submit}>
            {busy ? "Connexion…" : mode === "create" ? "Ouvrir le salon" : "Entrer dans le salon"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setMode("choose");
              clearError();
            }}
          >
            Retour
          </Button>
        </>
      }
    >
      <div className="flex flex-1 flex-col justify-center gap-6 py-6">
        <h1 className={`nx-title nx-on-1 m-0 ${mode === "create" ? "nx-pinkish" : ""}`}>
          {mode === "create" ? "Tu ouvres le bar" : "Entre dans la partie"}
        </h1>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {mode === "join" && (
            <label className="flex flex-col gap-2">
              <span className="nx-label">Code de la partie</span>
              <TextField
                value={code}
                inputMode="text"
                autoCapitalize="characters"
                maxLength={4}
                placeholder="ABCD"
                className="nx-codefield text-center text-3xl! tracking-[0.3em] uppercase"
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
                  clearError();
                }}
              />
            </label>
          )}
          <label className="flex flex-col gap-2">
            <span className="nx-label">Ton prénom</span>
            <TextField
              value={name}
              maxLength={24}
              placeholder="Ex. Camille"
              autoCapitalize="words"
              enterKeyHint="go"
              onChange={(e) => {
                setName(e.target.value);
                clearError();
              }}
            />
          </label>
          <button type="submit" hidden />
        </form>
        {mode === "join" && (
          <Note>Déjà dans la partie mais déconnecté ? Remets le même prénom pour reprendre ta place.</Note>
        )}
        {error && <Note tone="danger">{error}</Note>}
      </div>
    </Screen>
  );
}

const POINTS = [
  { Icon: IconDice, color: "#45e3ff", text: "Un mini-jeu tiré au hasard à chaque manche" },
  { Icon: IconPint, color: "#ffb627", text: "Les gorgées sont comptées pour toi" },
  { Icon: IconTrophy, color: "#ff3d8b", text: "À la fin, le classement désigne le cul sec" },
];
