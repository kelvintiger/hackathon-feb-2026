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

