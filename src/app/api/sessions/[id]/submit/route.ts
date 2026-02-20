import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const { reflection } = await req.json();
    const current = await db.session.findUnique({
      where: { id: params.id },
      select: { learnerId: true, status: true },
    });
    if (!current) return NextResponse.json({ error: "Session not found" }, { status: 404 });
    if (current.learnerId !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (current.status !== "ACTIVE") return NextResponse.json({ error: "Session is not active" }, { status: 400 });

    const session = await db.session.update({
      where: { id: params.id },
      data: {
        status: "SUBMITTED",
        reflection: reflection ?? null,
        submittedAt: new Date(),
      },
    });

    // Trigger score generation in background (fire and forget for demo)
    // In prod this would be a queue job
    triggerScoring(params.id).catch(console.error);

    return NextResponse.json({
      id: session.id,
      status: session.status,
      submittedAt: session.submittedAt?.toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Failed to submit session" }, { status: 500 });
  }
}

async function triggerScoring(sessionId: string) {
  await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/scoring/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
}
