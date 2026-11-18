import { setTimeout } from "node:timers/promises";
import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { authDenied, getCompanyAccess } from "@/lib/auth";
import { buildDemoReply, NETWORK_ERROR } from "@/lib/demo-chat";

export async function POST(request: NextRequest) {
  const access = await getCompanyAccess();
  if (!access) return authDenied();
  let message: unknown;
  try { ({ message } = await request.json()); }
  catch { return NextResponse.json({ error: "Invalid message" }, { status: 400 }); }
  if (typeof message !== "string" || !message.trim() || message.length > 2000) return NextResponse.json({ error: "Enter a message between 1 and 2000 characters" }, { status: 400 });
  try {
    // 2 seconds + a random 0–2000 milliseconds, including unmatched prompts.
    await setTimeout(2000 + randomInt(0, 2001), undefined, { signal: request.signal });
    // Revocation during the simulated request also denies access.
    const current = await getCompanyAccess();
    if (!current) return authDenied();
    const sections = buildDemoReply(message, current.data);
    if (!sections.length) return NextResponse.json({ error: NETWORK_ERROR }, { status: 503 });
    return NextResponse.json({ success: true, source: "demo", companyName: current.session.companyName, sections }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: NETWORK_ERROR }, { status: 503 });
  }
}
