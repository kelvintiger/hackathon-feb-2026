import { NextRequest, NextResponse } from "next/server";
import { generateSessionScores } from "@/lib/scoring/generate-scores";

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 });

    const result = await generateSessionScores(sessionId);

    return NextResponse.json(result);
  } catch (e) {
    console.error(e);
    const message = e instanceof Error ? e.message : "Failed to generate scores";
    const status = message === "Session not found" ? 404 : message === "No drafts found" ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
