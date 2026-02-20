import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { AiConversationAnalysis, ReceiptsData } from "@/types";

function tryParseJson(value: string | null): unknown | null {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function GET(_req: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    const session = await db.session.findUnique({
      where: { id: params.sessionId },
      include: {
        assignment: { include: { tester: true } },
        learner: true,
        drafts: { orderBy: { version: "asc" } },
        aiInteractions: { orderBy: { createdAt: "asc" } },
        suggestedScores: true,
        humanScores: true,
        feedback: true,
        effortQ3Score: true,
      },
    });

    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    const finalDraft = [...session.drafts].reverse().find((d) => !d.isAutoSave) ?? session.drafts[session.drafts.length - 1];

    const outputSuggested = session.suggestedScores.find((s) => s.type === "OUTPUT");
    const effortSuggested = session.suggestedScores.find((s) => s.type === "EFFORT");
    const outputHuman = session.humanScores.find((s) => s.type === "OUTPUT");
    const effortHuman = session.humanScores.find((s) => s.type === "EFFORT");

    let receipts: ReceiptsData | null = null;
    if (outputSuggested?.receipts && outputSuggested.receipts !== "{}") {
      try { receipts = JSON.parse(outputSuggested.receipts); } catch { /* ignore */ }
    }

    let effortAnalysis: AiConversationAnalysis | null = null;
    if (effortSuggested?.receipts) {
      try { effortAnalysis = JSON.parse(effortSuggested.receipts); } catch { /* ignore */ }
    }

    return NextResponse.json({
      session: {
        id: session.id,
        status: session.status,
        reflection: session.reflection,
        startedAt: session.startedAt.toISOString(),
        submittedAt: session.submittedAt?.toISOString() ?? null,
      },
      assignment: {
        id: session.assignment.id,
        title: session.assignment.title,
        description: session.assignment.description,
        type: session.assignment.type,
        rubric: JSON.parse(session.assignment.rubric),
        constraints: session.assignment.constraints,
        aiMode: session.assignment.aiMode,
        outputWeight: session.assignment.outputWeight,
        effortWeight: session.assignment.effortWeight,
      },
      learner: { id: session.learner.id, name: session.learner.name, role: session.learner.role },
      finalDraft: finalDraft ? { id: finalDraft.id, version: finalDraft.version, content: finalDraft.content, isAutoSave: finalDraft.isAutoSave, createdAt: finalDraft.createdAt.toISOString() } : null,
      allDrafts: session.drafts.map((d) => ({ id: d.id, version: d.version, content: d.content, isAutoSave: d.isAutoSave, createdAt: d.createdAt.toISOString() })),
      aiInteractions: session.aiInteractions.map((ai) => ({
        id: ai.id,
        prompt: ai.prompt,
        response: ai.response,
        intent: ai.intent,
        editStatus: ai.editStatus,
        proposal: tryParseJson(ai.agentPayload),
        appliedDraftId: ai.appliedDraftId,
        appliedAt: ai.appliedAt?.toISOString() ?? null,
        promptType: ai.promptType,
        activeSection: ai.activeSection,
        model: ai.model,
        createdAt: ai.createdAt.toISOString(),
        scores: ai.scoredAt ? {
          engagementScore: ai.engagementScore,
          criticalThinkingScore: ai.criticalThinkingScore,
          domainKnowledgeScore: ai.domainKnowledgeScore,
          revisionIntegrationScore: ai.revisionIntegrationScore,
          scoreRationale: ai.scoreRationale ? JSON.parse(ai.scoreRationale) : null,
          knowledgeFacts: ai.knowledgeFacts ? JSON.parse(ai.knowledgeFacts) : [],
          scoredAt: ai.scoredAt.toISOString(),
        } : undefined,
      })),
      suggestedScores: {
        output: outputSuggested ? { id: outputSuggested.id, type: "OUTPUT", dimensions: JSON.parse(outputSuggested.dimensions), totalScore: outputSuggested.totalScore, confidence: outputSuggested.confidence } : null,
        effort: effortSuggested ? { id: effortSuggested.id, type: "EFFORT", dimensions: JSON.parse(effortSuggested.dimensions), totalScore: effortSuggested.totalScore, confidence: effortSuggested.confidence } : null,
      },
      humanScores: {
        output: outputHuman ? { dimensions: JSON.parse(outputHuman.dimensions), totalScore: outputHuman.totalScore, overrideReason: outputHuman.overrideReason, createdAt: outputHuman.createdAt.toISOString() } : null,
        effort: effortHuman ? { dimensions: JSON.parse(effortHuman.dimensions), totalScore: effortHuman.totalScore, overrideReason: effortHuman.overrideReason, createdAt: effortHuman.createdAt.toISOString() } : null,
      },
      effortAnalysis,
      effortQ3Score: session.effortQ3Score ? {
        engagementQuality: session.effortQ3Score.engagementQuality,
        criticalThinking: session.effortQ3Score.criticalThinking,
        domainKnowledge: session.effortQ3Score.domainKnowledge,
        revisionIntegration: session.effortQ3Score.revisionIntegration,
        totalScore: session.effortQ3Score.totalScore,
        scoredInteractions: session.effortQ3Score.scoredInteractions,
        totalInteractions: session.effortQ3Score.totalInteractions,
        confidence: session.effortQ3Score.confidence,
        narrative: session.effortQ3Score.narrative,
        verdict: session.effortQ3Score.verdict,
        warningFlags: session.effortQ3Score.warningFlags ? JSON.parse(session.effortQ3Score.warningFlags) : [],
      } : null,
      receipts,
      feedback: session.feedback ? {
        strengths: JSON.parse(session.feedback.strengths),
        improvements: JSON.parse(session.feedback.improvements),
        drillRecommendation: session.feedback.drillRecommendation,
      } : null,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch review data" }, { status: 500 });
  }
}
