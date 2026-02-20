import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { scoreOutput } from "@/lib/scoring/output-scorer";
import { buildReceipts } from "@/lib/scoring/receipts";
import { scoreEffort } from "@/lib/scoring/effort-scorer";
import type { RubricDimension } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { sessionId } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 });

    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: {
        assignment: true,
        drafts: { orderBy: { version: "asc" } },
        aiInteractions: { orderBy: { createdAt: "asc" } },
        suggestedScores: true,
      },
    });

    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    // Return existing scores if already generated (seed data path — demo safe)
    if (session.suggestedScores.length >= 2) {
      const output = session.suggestedScores.find((s) => s.type === "OUTPUT");
      const effort = session.suggestedScores.find((s) => s.type === "EFFORT");
      return NextResponse.json({
        output: output ? { id: output.id, type: output.type, dimensions: JSON.parse(output.dimensions), totalScore: output.totalScore, confidence: output.confidence, receipts: JSON.parse(output.receipts) } : null,
        effort: effort ? { id: effort.id, type: effort.type, dimensions: JSON.parse(effort.dimensions), totalScore: effort.totalScore, confidence: effort.confidence } : null,
      });
    }

    const rubric: RubricDimension[] = JSON.parse(session.assignment.rubric);
    const finalDraft = [...session.drafts].sort((a, b) => b.version - a.version).find((d) => !d.isAutoSave) ?? session.drafts[session.drafts.length - 1];
    const draft0 = session.drafts.find((d) => d.version === 0);

    if (!finalDraft) return NextResponse.json({ error: "No drafts found" }, { status: 400 });

    // Generate output score
    const { dimensions: outputDimensions, confidence } = await scoreOutput({
      content: finalDraft.content,
      rubric,
      assignmentTitle: session.assignment.title,
    });

    const outputTotal = outputDimensions.reduce((sum, d) => sum + d.score, 0);

    // Build receipts — use fallback draft0 scores (heuristic: 40% of final)
    const draft0Scores = draft0
      ? outputDimensions.map((d) => ({ dimension: d.dimension, score: Math.max(1, Math.round(d.score * 0.5)) }))
      : outputDimensions.map((d) => ({ dimension: d.dimension, score: 1 }));

    const finalScores = outputDimensions.map((d) => ({ dimension: d.dimension, score: d.score }));

    const receipts = buildReceipts({
      drafts: session.drafts,
      aiInteractions: session.aiInteractions,
      reflection: session.reflection,
      draft0Scores,
      finalScores,
    });

    // Effort score (aggregated from per-prompt scores when available)
    const effortResult = await scoreEffort({
      aiInteractions: session.aiInteractions.map((ai) => ({
        prompt: ai.prompt,
        response: ai.response,
        intent: ai.intent,
        editStatus: ai.editStatus,
        promptType: ai.promptType,
        createdAt: ai.createdAt,
        engagementScore: ai.engagementScore,
        criticalThinkingScore: ai.criticalThinkingScore,
        domainKnowledgeScore: ai.domainKnowledgeScore,
        revisionIntegrationScore: ai.revisionIntegrationScore,
        scoreRationale: ai.scoreRationale,
        knowledgeFacts: ai.knowledgeFacts,
      })),
      drafts: session.drafts.map((d) => ({
        version: d.version,
        content: d.content,
        isAutoSave: d.isAutoSave,
        source: d.source,
        createdAt: d.createdAt,
      })),
      reflection: session.reflection,
      assignmentTitle: session.assignment.title,
    });

    // Attach conversation analysis to receipts
    receipts.conversationAnalysis = effortResult.analysis;

    const receiptsJson = JSON.stringify(receipts);

    // Save to DB
    const [outputScore, effortScore] = await Promise.all([
      db.suggestedScore.create({
        data: {
          sessionId,
          type: "OUTPUT",
          dimensions: JSON.stringify(outputDimensions),
          totalScore: outputTotal,
          receipts: receiptsJson,
          confidence,
        },
      }),
      db.suggestedScore.create({
        data: {
          sessionId,
          type: "EFFORT",
          dimensions: JSON.stringify(effortResult.dimensions),
          totalScore: effortResult.totalScore,
          receipts: receiptsJson,
          confidence: effortResult.confidence,
        },
      }),
    ]);

    return NextResponse.json({
      output: { id: outputScore.id, type: "OUTPUT", dimensions: outputDimensions, totalScore: outputTotal, confidence, receipts },
      effort: { id: effortScore.id, type: "EFFORT", dimensions: effortResult.dimensions, totalScore: effortResult.totalScore, confidence: effortResult.confidence },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to generate scores" }, { status: 500 });
  }
}
