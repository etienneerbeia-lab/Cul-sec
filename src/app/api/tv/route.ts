import { NextResponse } from "next/server";
import { handleError } from "@/lib/auth";
import { createRoom } from "@/lib/store";

// Écran TV : ouvre un salon vide. La télé ne reçoit aucune session : elle
// ne joue pas, elle affiche. Le premier téléphone qui rejoint devient l'hôte.
export async function POST() {
  try {
    const room = await createRoom(null);
    return NextResponse.json({ code: room.code });
  } catch (e) {
    return handleError(e);
  }
}
