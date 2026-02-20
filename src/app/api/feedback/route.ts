import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const reviewerId = req.headers.get("x-user-id");
  if (!reviewerId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const { sessionId, strengths, improvements, drillRecommendation } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 });

    const feedback = await db.feedback.upsert({
      where: { sessionId },
      update: {
        strengths: JSON.stringify(strengths ?? []),
        improvements: JSON.stringify(improvements ?? []),
        drillRecommendation: drillRecommendation ?? null,
        reviewerId,
      },
      create: {
        sessionId,
        reviewerId,
        strengths: JSON.stringify(strengths ?? []),
        improvements: JSON.stringify(improvements ?? []),
        drillRecommendation: drillRecommendation ?? null,
      },
    });

    return NextResponse.json({ id: feedback.id, sessionId: feedback.sessionId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 });
  }
}
