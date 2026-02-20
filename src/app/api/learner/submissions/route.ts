import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id required" }, { status: 400 });

  try {
    const sessions = await db.session.findMany({
      where: { learnerId: userId, status: { in: ["SUBMITTED", "IN_REVIEW", "REVIEWED"] } },
      include: {
        assignment: true,
        humanScores: true,
        suggestedScores: true,
        feedback: true,
      },
      orderBy: { submittedAt: "desc" },
    });

    const submissions = sessions.map((s) => {
      const outputScore = s.humanScores.find((h) => h.type === "OUTPUT") ??
        s.suggestedScores.find((sg) => sg.type === "OUTPUT");
      const effortScore = s.humanScores.find((h) => h.type === "EFFORT") ??
        s.suggestedScores.find((sg) => sg.type === "EFFORT");

      return {
        sessionId: s.id,
        assignmentTitle: s.assignment.title,
        assignmentType: s.assignment.type,
        submittedAt: s.submittedAt,
        outputScore: outputScore ? { total: outputScore.totalScore, dimensions: JSON.parse(outputScore.dimensions) } : null,
        effortScore: effortScore ? { total: effortScore.totalScore, dimensions: JSON.parse(effortScore.dimensions) } : null,
        feedback: s.feedback ? {
          strengths: JSON.parse(s.feedback.strengths),
          improvements: JSON.parse(s.feedback.improvements),
          drillRecommendation: s.feedback.drillRecommendation,
        } : null,
      };
    });

    return NextResponse.json({ submissions });
  } catch {
    return NextResponse.json({ error: "Failed to load submissions" }, { status: 500 });
  }
}
