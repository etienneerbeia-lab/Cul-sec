// « Tu bois ! » plein écran : vignette rouge, texte qui tremble, verre qui se
// vide. Purement décoratif (le toast porte le message) ; s'efface tout seul
// et ne bloque jamais les taps.
export default function DrinkOverlay({ n }: { n: number }) {
  return (
    <div className="an-drink" aria-hidden="true">
      <div className="an-drink-bg" />
      <div className="an-drink-vign" />
      <div className="an-drink-body">
        <div className="an-drink-pop">
          <div className="an-drink-title">Tu bois !</div>
        </div>
        <div className="an-drink-glass">
          <div className="an-drink-beer" />
        </div>
        <div className="an-drink-n">
          {n} gorgée{n > 1 ? "s" : ""}
        </div>
      </div>
    </div>
  );
}
