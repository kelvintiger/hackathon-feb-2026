import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const assignmentId = req.nextUrl.searchParams.get("assignmentId");

  try {
    const sessions = await db.session.findMany({
      where: {
        status: { in: ["SUBMITTED", "IN_REVIEW", "REVIEWED"] },
        ...(assignmentId ? { assignmentId } : {}),
      },
      include: {
        learner: true,
        assignment: true,
        suggestedScores: true,
      },
      orderBy: { submittedAt: "desc" },
    });

    const items = sessions.map((s) => {
      const outputScore = s.suggestedScores.find((sc) => sc.type === "OUTPUT");
      const effortScore = s.suggestedScores.find((sc) => sc.type === "EFFORT");

      return {
        sessionId: s.id,
        learner: { id: s.learner.id, name: s.learner.name, role: s.learner.role },
        assignment: { id: s.assignment.id, title: s.assignment.title, type: s.assignment.type },
        status: s.status,
        suggestedOutputScore: outputScore?.totalScore ?? null,
        suggestedEffortScore: effortScore?.totalScore ?? null,
        confidence: outputScore?.confidence ?? null,
        submittedAt: s.submittedAt?.toISOString() ?? s.startedAt.toISOString(),
      };
    });

    return NextResponse.json(items);
  } catch {
    return NextResponse.json({ error: "Failed to fetch queue" }, { status: 500 });
  }
}
