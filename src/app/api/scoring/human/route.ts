import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const reviewerId = req.headers.get("x-user-id");
  if (!reviewerId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const { sessionId, type, dimensions, totalScore, overrideReason } = await req.json();
    if (!sessionId || !type || !dimensions) {
      return NextResponse.json({ error: "sessionId, type, dimensions required" }, { status: 400 });
    }

    const score = await db.humanScore.create({
      data: {
        sessionId,
        reviewerId,
        type,
        dimensions: JSON.stringify(dimensions),
        totalScore,
        overrideReason: overrideReason ?? null,
      },
    });

    return NextResponse.json(
      { id: score.id, type: score.type, totalScore: score.totalScore, createdAt: score.createdAt.toISOString() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save human score" }, { status: 500 });
  }
}
