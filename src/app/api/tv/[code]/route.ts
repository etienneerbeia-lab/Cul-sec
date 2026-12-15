import { NextRequest, NextResponse } from "next/server";
import { handleError, roomCode } from "@/lib/auth";
import { scheduleDealerJobs } from "@/lib/dealer/llm";
import { awaySlugs, tick } from "@/lib/game/room";
import { viewFor } from "@/lib/game/view";
import { mutateRoom, readRoom, type Room } from "@/lib/store";

export const maxDuration = 30;

// Rafraîchissement de l'écran TV : la vue d'un spectateur (aucun secret,
// aucune main), sans session ni présence. Comme pour un joueur, la lecture
// fait aussi avancer la partie (bots, délais) si quelque chose est dû.
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  try {
    const code = await roomCode(params);
    const snap = await readRoom(code);
    if (!snap) return NextResponse.json({ error: "Code introuvable." }, { status: 404 });
    const now = Date.now();
    let room: Room = snap.room;
    let version = snap.version;
    const probe: Room = structuredClone(room);
    if (tick(probe, now, snap.seen)) {
      const res = await mutateRoom(code, (r, s) => (tick(r, Date.now(), s.seen) ? true : false));
      room = res.room;
      version = res.version;
    }
    scheduleDealerJobs(code, room);
    const { game } = viewFor(room.game, null);
    return NextResponse.json({
      v: version,
      serverNow: Date.now(),
      code,
      players: room.players,
      hostSlug: room.hostSlug,
      game,
      away: awaySlugs(room, now, snap.seen),
    });
  } catch (e) {
    return handleError(e);
  }
}
