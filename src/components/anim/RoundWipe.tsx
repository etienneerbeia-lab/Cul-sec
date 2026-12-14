"use client";

import { useState } from "react";

// Bande néon en biais qui balaie l'écran au changement de manche. Elle se
// retire du DOM une fois passée.
export default function RoundWipe() {
  const [done, setDone] = useState(false);
  if (done) return null;
  return (
    <div className="an-trans" aria-hidden="true">
      <div className="an-trans-wipe" onAnimationEnd={() => setDone(true)} />
    </div>
  );
}
