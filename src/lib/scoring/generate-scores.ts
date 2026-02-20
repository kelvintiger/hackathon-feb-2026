import { db } from "@/lib/db";
import { scoreOutput } from "@/lib/scoring/output-scorer";
import { scoreEffort } from "@/lib/scoring/effort-scorer";
import { scorePrompt } from "@/lib/scoring/prompt-scorer";
import { buildReceipts } from "@/lib/scoring/receipts";
import type { RubricDimension, ScoreDimension, ReceiptsData, AiConversationAnalysis } from "@/types";

export interface GenerateResult {
  output: {
    id: string;
    type: "OUTPUT";
    dimensions: ScoreDimension[];
    totalScore: number;
    confidence: number;
    receipts: ReceiptsData;
  };
  effort: {
    id: string;
    type: "EFFORT";
    dimensions: ScoreDimension[];
    totalScore: number;
    confidence: number;
    analysis: AiConversationAnalysis;
  };
}

export async function generateSessionScores(sessionId: string): Promise<GenerateResult> {
  const session = await db.session.findUnique({
    where: { id: sessionId },
    include: {
      assignment: true,
      drafts: { orderBy: { version: "asc" } },
      aiInteractions: { orderBy: { createdAt: "asc" } },
      suggestedScores: true,
    },
  });

  if (!session) throw new Error("Session not found");

  console.log(`[generate-scores] Session ${sessionId}: ${session.aiInteractions.length} interactions, ${session.drafts.length} drafts`);

  const rubric: RubricDimension[] = JSON.parse(session.assignment.rubric);
  const finalDraft = [...session.drafts].sort((a, b) => b.version - a.version).find((d) => !d.isAutoSave) ?? session.drafts[session.drafts.length - 1];
  const draft0 = session.drafts.find((d) => d.version === 0);

  if (!finalDraft) throw new Error("No drafts found");

  // Generate output score
  const { dimensions: outputDimensions, confidence } = await scoreOutput({
    content: finalDraft.content,
    rubric,
    assignmentTitle: session.assignment.title,
  });

  const outputTotal = outputDimensions.reduce((sum, d) => sum + d.score, 0);

  // Build receipts — use fallback draft0 scores (heuristic: 50% of final)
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

  const receiptsJson = JSON.stringify(receipts);

  // Score any unscored prompts before running effort aggregation
  const unscoredInteractions = session.aiInteractions.filter((i) => typeof i.engagementScore !== "number");
  console.log(`[generate-scores] ${unscoredInteractions.length}/${session.aiInteractions.length} interactions need prompt scoring`);
  if (unscoredInteractions.length > 0) {
    const allInteractions = session.aiInteractions;
    await Promise.all(
      unscoredInteractions.map(async (interaction) => {
        const idx = allInteractions.indexOf(interaction);
        const previousInteractions = allInteractions
          .slice(Math.max(0, idx - 3), idx)
          .map((p) => ({ prompt: p.prompt, response: p.response }));

        try {
          const scores = await scorePrompt({
            prompt: interaction.prompt,
            response: interaction.response,
            promptType: interaction.promptType,
            previousInteractions,
            currentContent: null,
            assignmentTitle: session.assignment.title,
            rubric,
          });

          await db.aiInteraction.update({
            where: { id: interaction.id },
            data: {
              engagementScore: scores.engagementScore,
              criticalThinkingScore: scores.criticalThinkingScore,
              domainKnowledgeScore: scores.domainKnowledgeScore,
              revisionIntegrationScore: scores.revisionIntegrationScore,
              scoreRationale: JSON.stringify(scores.rationale),
              knowledgeFacts: JSON.stringify(scores.knowledgeFacts),
              scoredAt: new Date(),
            },
          });

          // Update the in-memory object so scoreEffort sees the new scores
          interaction.engagementScore = scores.engagementScore;
          interaction.criticalThinkingScore = scores.criticalThinkingScore;
          interaction.domainKnowledgeScore = scores.domainKnowledgeScore;
          interaction.revisionIntegrationScore = scores.revisionIntegrationScore;
          interaction.scoreRationale = JSON.stringify(scores.rationale);
          interaction.knowledgeFacts = JSON.stringify(scores.knowledgeFacts);
          interaction.scoredAt = new Date();
        } catch (e) {
          console.error(`Failed to score prompt ${interaction.id}:`, e);
        }
      })
    );
  }

  // Generate effort score
  const effortResult = await scoreEffort({
    aiInteractions: session.aiInteractions,
    drafts: session.drafts,
    reflection: session.reflection,
    assignmentTitle: session.assignment.title,
    rubric,
  });

  const effortTotal = effortResult.dimensions.reduce((sum, d) => sum + d.score, 0);

  console.log(`[generate-scores] Output total=${outputTotal} confidence=${confidence}`);
  console.log(`[generate-scores] Effort total=${effortTotal} confidence=${effortResult.confidence} dimensions:`, effortResult.dimensions.map((d) => `${d.dimension}=${d.score}/${d.maxScore}`).join(", "));

  // Save to DB — delete stale rows first so re-scoring never accumulates duplicates
  await Promise.all([
    db.suggestedScore.deleteMany({ where: { sessionId } }),
    db.effortQ3Score.deleteMany({ where: { sessionId } }),
  ]);

  const scoredInteractions = session.aiInteractions.filter((i) => typeof i.engagementScore === "number").length;
  const analysis = effortResult.analysis;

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
        totalScore: effortTotal,
        receipts: JSON.stringify(analysis),
        confidence: effortResult.confidence,
      },
    }),
    db.effortQ3Score.create({
      data: {
        sessionId,
        engagementQuality: analysis.engagementQuality.score,
        criticalThinking: analysis.criticalThinking.score,
        domainKnowledge: analysis.domainKnowledge.score,
        revisionIntegration: analysis.revisionIntegration.score,
        totalScore: effortTotal,
        scoredInteractions,
        totalInteractions: session.aiInteractions.length,
        confidence: effortResult.confidence,
        narrative: analysis.overallNarrative || null,
        verdict: analysis.verdict || null,
        warningFlags: analysis.warningFlags?.length ? JSON.stringify(analysis.warningFlags) : null,
      },
    }),
  ]);

  console.log(`[generate-scores] Saved EffortQ3Score: E=${analysis.engagementQuality.score} C=${analysis.criticalThinking.score} D=${analysis.domainKnowledge.score} R=${analysis.revisionIntegration.score} (${scoredInteractions}/${session.aiInteractions.length} scored)`);

  return {
    output: { id: outputScore.id, type: "OUTPUT", dimensions: outputDimensions, totalScore: outputTotal, confidence, receipts },
    effort: { id: effortScore.id, type: "EFFORT", dimensions: effortResult.dimensions, totalScore: effortTotal, confidence: effortResult.confidence, analysis: effortResult.analysis },
  };
}
