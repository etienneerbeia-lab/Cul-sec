"use client";

import dynamic from "next/dynamic";

// L'écran TV lit localStorage et l'adresse de la page dès le premier rendu :
// il n'est rendu que dans le navigateur.
const TvApp = dynamic(() => import("./TvApp"), { ssr: false, loading: () => <div className="tv" /> });

export default function TvClient() {
  return <TvApp />;
}
