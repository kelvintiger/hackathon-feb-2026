import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateSessionScores } from "@/lib/scoring/generate-scores";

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

    // Clear all stale scores and feedback from any prior submission/review
    const cleared = await Promise.all([
      db.suggestedScore.deleteMany({ where: { sessionId: params.id } }),
      db.humanScore.deleteMany({ where: { sessionId: params.id } }),
      db.feedback.deleteMany({ where: { sessionId: params.id } }),
      db.effortQ3Score.deleteMany({ where: { sessionId: params.id } }),
      // Reset per-prompt scores so they get re-scored fresh
      db.aiInteraction.updateMany({
        where: { sessionId: params.id, scoredAt: { not: null } },
        data: {
          engagementScore: null,
          criticalThinkingScore: null,
          domainKnowledgeScore: null,
          revisionIntegrationScore: null,
          scoreRationale: null,
          knowledgeFacts: null,
          scoredAt: null,
        },
      }),
    ]);
    console.log(`[submit] Cleared stale data for session ${params.id}: ${cleared[0].count} suggested, ${cleared[1].count} human, ${cleared[2].count} feedback, ${cleared[3].count} effortQ3, ${cleared[4].count} prompt scores reset`);

    const session = await db.session.update({
      where: { id: params.id },
      data: {
        status: "SUBMITTED",
        reflection: reflection ?? null,
        submittedAt: new Date(),
      },
    });

    // Generate scores synchronously so they exist when the tester opens review
    try {
      console.log(`[submit] Generating scores for session ${params.id}`);
      const result = await generateSessionScores(params.id);
      console.log(`[submit] Scores generated — output=${result.output.totalScore} effort=${result.effort.totalScore}`);
    } catch (e) {
      console.error(`[submit] Score generation FAILED for session ${params.id}:`, e);
    }

    return NextResponse.json({
      id: session.id,
      status: session.status,
      submittedAt: session.submittedAt?.toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Failed to submit session" }, { status: 500 });
  }
}
