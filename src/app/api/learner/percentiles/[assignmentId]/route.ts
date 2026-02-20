import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computePercentile, buildHistogram } from "@/lib/scoring/percentiles";
import type { PercentileData } from "@/types";

export async function GET(req: NextRequest, { params }: { params: { assignmentId: string } }) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id required" }, { status: 400 });

  try {
    // Get all reviewed sessions for this assignment
    const sessions = await db.session.findMany({
      where: { assignmentId: params.assignmentId, status: "REVIEWED" },
      include: { humanScores: true, suggestedScores: true, assignment: true },
    });

    if (sessions.length === 0) {
      // Return static demo data (Alice at 83rd percentile)
      return NextResponse.json(buildDemoPercentiles());
    }

    const getScore = (sessionId: string, type: "OUTPUT" | "EFFORT") => {
      const s = sessions.find((s) => s.id === sessionId);
      if (!s) return 0;
      const human = s.humanScores.find((sc) => sc.type === type);
      const suggested = s.suggestedScores.find((sc) => sc.type === type);
      return human?.totalScore ?? suggested?.totalScore ?? 0;
    };

    const getMaxScore = (sessionId: string, type: "OUTPUT" | "EFFORT") => {
      const s = sessions.find((s) => s.id === sessionId);
      if (!s) return 20;
      const rubric = JSON.parse(s.assignment.rubric);
      return rubric.reduce((sum: number, r: { maxPoints: number }) => sum + r.maxPoints, 0);
    };

    const outputScores = sessions.map((s) => (getScore(s.id, "OUTPUT") / getMaxScore(s.id, "OUTPUT")) * 100);
    const effortScores = sessions.map((s) => (getScore(s.id, "EFFORT") / 40) * 100);
    const combinedScores = sessions.map((s) => {
      const outPct = getScore(s.id, "OUTPUT") / getMaxScore(s.id, "OUTPUT");
      const effPct = getScore(s.id, "EFFORT") / 40;
      return (outPct * s.assignment.outputWeight + effPct * s.assignment.effortWeight);
    });

    const mySession = sessions.find((s) => s.learnerId === userId);
    if (!mySession) return NextResponse.json(buildDemoPercentiles());

    const myOutput = (getScore(mySession.id, "OUTPUT") / getMaxScore(mySession.id, "OUTPUT")) * 100;
    const myEffort = (getScore(mySession.id, "EFFORT") / 40) * 100;
    const myCombined = (getScore(mySession.id, "OUTPUT") / getMaxScore(mySession.id, "OUTPUT")) * mySession.assignment.outputWeight
      + (getScore(mySession.id, "EFFORT") / 40) * mySession.assignment.effortWeight;

    const { bins, counts } = buildHistogram(combinedScores);

    const data: PercentileData = {
      overall: { percentile: computePercentile(combinedScores, myCombined), totalLearners: sessions.length },
      output: { percentile: computePercentile(outputScores, myOutput), totalLearners: sessions.length },
      effort: { percentile: computePercentile(effortScores, myEffort), totalLearners: sessions.length },
      distribution: { bins, counts, learnerBin: Math.floor(myCombined / 10) * 10 },
    };

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to compute percentiles" }, { status: 500 });
  }
}

function buildDemoPercentiles(): PercentileData {
  return {
    overall: { percentile: 83, totalLearners: 3 },
    output: { percentile: 83, totalLearners: 3 },
    effort: { percentile: 100, totalLearners: 3 },
    distribution: {
      bins: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90],
      counts: [0, 0, 0, 0, 1, 0, 0, 1, 0, 1],
      learnerBin: 80,
    },
  };
}
