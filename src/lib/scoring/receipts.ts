import type { Draft, AiInteraction } from "@prisma/client";
import type { ReceiptsData, RubricDimension } from "@/types";

export function buildReceipts({
  drafts,
  aiInteractions,
  reflection,
  draft0Scores,
  finalScores,
}: {
  drafts: Draft[];
  aiInteractions: AiInteraction[];
  reflection: string | null;
  draft0Scores: { dimension: string; score: number }[];
  finalScores: { dimension: string; score: number }[];
}): ReceiptsData {
  const sortedDrafts = [...drafts].sort((a, b) => a.version - b.version);

  // Rubric deltas
  const rubricDeltas = draft0Scores.map((d0) => {
    const final = finalScores.find((f) => f.dimension === d0.dimension);
    return {
      dimension: d0.dimension,
      draft0Score: d0.score,
      finalScore: final?.score ?? d0.score,
      delta: (final?.score ?? d0.score) - d0.score,
    };
  });

  // Diff summary
  const manualDrafts = sortedDrafts.filter((d) => !d.isAutoSave);
  let meaningfulRevisions = 0;
  for (let i = 1; i < manualDrafts.length; i++) {
    const prev = manualDrafts[i - 1].content;
    const curr = manualDrafts[i].content;
    if (Math.abs(curr.length - prev.length) > 50 || levenshteinApprox(prev, curr) > 100) {
      meaningfulRevisions++;
    }
  }

  const firstContent = sortedDrafts[0]?.content ?? "";
  const lastContent = sortedDrafts[sortedDrafts.length - 1]?.content ?? "";
  const firstLines = firstContent.split("\n").length;
  const lastLines = lastContent.split("\n").length;

  // Prompt trace summary
  const promptTypes: Record<string, number> = {};
  for (const ai of aiInteractions) {
    const pt = ai.promptType ?? "custom";
    promptTypes[pt] = (promptTypes[pt] ?? 0) + 1;
  }

  const learningTypes = new Set(["critique", "find_gaps", "improve_structure", "explain", "suggest_tests", "debug"]);
  const learningOriented = aiInteractions.filter((ai) => learningTypes.has(ai.promptType ?? "custom")).length;

  return {
    rubricDeltas,
    diffSummary: {
      totalCheckpoints: manualDrafts.length,
      meaningfulRevisions,
      linesAdded: Math.max(0, lastLines - firstLines),
      linesRemoved: Math.max(0, firstLines - lastLines),
    },
    promptTraceSummary: {
      totalPrompts: aiInteractions.length,
      promptTypes,
      learningOriented,
      directAnswer: aiInteractions.length - learningOriented,
    },
    reflectionExcerpt: reflection ?? "",
  };
}

function levenshteinApprox(a: string, b: string): number {
  // Rough approximation using common subsequence length
  if (a === b) return 0;
  return Math.abs(a.length - b.length) + (a.substring(0, 200) !== b.substring(0, 200) ? 50 : 0);
}

export function computeEffortScore(receipts: ReceiptsData): {
  dimensions: { dimension: string; score: number; maxScore: number; rationale: string }[];
  totalScore: number;
} {
  // Rubric improvement score (dominant signal)
  const avgDelta = receipts.rubricDeltas.length > 0
    ? receipts.rubricDeltas.reduce((sum, d) => sum + d.delta, 0) / receipts.rubricDeltas.length
    : 0;
  const rubricScore = Math.min(10, Math.max(0, Math.round(avgDelta * 2.5 + 2)));

  // Meaningful revisions score
  const { meaningfulRevisions, totalCheckpoints } = receipts.diffSummary;
  const revisionScore = Math.min(10, Math.round(meaningfulRevisions * 2.5));

  // AI usage quality
  const { totalPrompts, learningOriented } = receipts.promptTraceSummary;
  const aiScore = totalPrompts === 0 ? 5 : Math.round((learningOriented / totalPrompts) * 10);

  // Reflection quality (word count heuristic)
  const wordCount = receipts.reflectionExcerpt.split(" ").filter(Boolean).length;
  const reflectionScore = Math.min(10, Math.round(wordCount / 5));

  const totalScore = rubricScore + revisionScore + aiScore + reflectionScore;

  return {
    dimensions: [
      { dimension: "Rubric Improvement", score: rubricScore, maxScore: 10, rationale: `Average rubric score change: +${avgDelta.toFixed(1)} across all dimensions.` },
      { dimension: "Meaningful Revisions", score: revisionScore, maxScore: 10, rationale: `${meaningfulRevisions} of ${totalCheckpoints - 1} draft transitions had meaningful changes.` },
      { dimension: "AI Usage Quality", score: aiScore, maxScore: 10, rationale: `${learningOriented}/${totalPrompts} AI interactions were learning-oriented.` },
      { dimension: "Reflection Quality", score: reflectionScore, maxScore: 10, rationale: `Reflection contains ~${wordCount} words of insight.` },
    ],
    totalScore,
  };
}
