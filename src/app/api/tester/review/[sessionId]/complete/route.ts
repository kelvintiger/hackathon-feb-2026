import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const LOW_CONFIDENCE_THRESHOLD = 0.65;
const HIGH_OVERRIDE_THRESHOLD = 0.2;

function safeParseDimensions(value: string | null | undefined): { maxScore?: number }[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function sumDimensionMax(dims: { maxScore?: number }[], fallback: number): number {
  const total = dims.reduce((sum, d) => sum + (typeof d.maxScore === "number" ? d.maxScore : 0), 0);
  return total > 0 ? total : fallback;
}

export async function POST(req: NextRequest, { params }: { params: { sessionId: string } }) {
  const reviewerId = req.headers.get("x-user-id");
  if (!reviewerId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const reviewer = await db.user.findUnique({
      where: { id: reviewerId },
      select: { role: true },
    });
    if (!reviewer || reviewer.role !== "TESTER") {
      return NextResponse.json({ error: "Only testers can complete reviews" }, { status: 403 });
    }

    const session = await db.session.findUnique({
      where: { id: params.sessionId },
      include: {
        assignment: true,
        suggestedScores: true,
        humanScores: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
    if (session.status === "REVIEWED") return NextResponse.json({ status: "REVIEWED", lowConfidence: false, highOverride: false, needsSecondReview: false });

    const outputSuggested = session.suggestedScores.find((s) => s.type === "OUTPUT");
    const effortSuggested = session.suggestedScores.find((s) => s.type === "EFFORT");
    const outputHuman = session.humanScores.find((s) => s.type === "OUTPUT");
    const effortHuman = session.humanScores.find((s) => s.type === "EFFORT");

    if (!outputHuman || !effortHuman) {
      return NextResponse.json({ error: "Human scores must be saved before completion" }, { status: 400 });
    }

    const rubric = JSON.parse(session.assignment.rubric) as { maxPoints: number }[];
    const outputMax = rubric.reduce((sum, r) => sum + (r.maxPoints ?? 0), 0) || 20;
    const effortMax = sumDimensionMax(safeParseDimensions(effortSuggested?.dimensions), 40);

    const lowConfidence = [outputSuggested?.confidence, effortSuggested?.confidence]
      .some((c) => typeof c === "number" && c < LOW_CONFIDENCE_THRESHOLD);

    const outputOverrideRatio = outputSuggested
      ? Math.abs(outputHuman.totalScore - outputSuggested.totalScore) / outputMax
      : 0;
    const effortOverrideRatio = effortSuggested
      ? Math.abs(effortHuman.totalScore - effortSuggested.totalScore) / effortMax
      : 0;
    const highOverride = outputOverrideRatio >= HIGH_OVERRIDE_THRESHOLD || effortOverrideRatio >= HIGH_OVERRIDE_THRESHOLD;

    const needsSecondReview = session.status !== "IN_REVIEW" && (lowConfidence || highOverride);
    const nextStatus = session.status === "IN_REVIEW"
      ? "REVIEWED"
      : needsSecondReview
        ? "IN_REVIEW"
        : "REVIEWED";

    const updated = await db.session.update({
      where: { id: params.sessionId },
      data: { status: nextStatus },
    });

    return NextResponse.json({
      status: updated.status,
      lowConfidence,
      highOverride,
      needsSecondReview: updated.status === "IN_REVIEW",
    });
  } catch {
    return NextResponse.json({ error: "Failed to mark reviewed" }, { status: 500 });
  }
}
