import { NextRequest, NextResponse } from "next/server";
import { cleanName, handleError, readBody } from "@/lib/auth";
import { slugify } from "@/lib/game/engine";
import { cleanHistory } from "@/lib/history";
import { createRoom, createSession, saveHistory, touchPresence } from "@/lib/store";
import { writeSessionCookie } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await readBody(req);
    const name = cleanName(body.name);
    const slug = slugify(name);
    const room = await createRoom({ name, slug });
    const [token] = await Promise.all([
      createSession(room.code, slug),
      touchPresence(room.code, slug),
      saveHistory(room.code, slug, cleanHistory(body.history)),
    ]);
    const res = NextResponse.json({ code: room.code, name, slug, isHost: true });
    writeSessionCookie(res, { code: room.code, token });
    return res;
  } catch (e) {
    return handleError(e);
  }
}
