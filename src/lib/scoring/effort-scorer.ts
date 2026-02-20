import type { AiConversationAnalysis, ScoreDimension } from "@/types";

interface EffortScorerInput {
  aiInteractions: {
    prompt: string;
    response: string;
    intent?: string | null;
    editStatus?: string | null;
    promptType: string | null;
    createdAt: Date | string;
    engagementScore: number | null;
    criticalThinkingScore: number | null;
    domainKnowledgeScore: number | null;
    revisionIntegrationScore: number | null;
    scoreRationale: string | null;
    knowledgeFacts: string | null;
  }[];
  drafts: { version: number; content: string; isAutoSave: boolean; source?: string; createdAt: Date | string }[];
  reflection: string | null;
  assignmentTitle: string;
  rubric: { dimension: string; description: string; maxPoints: number }[];
}

interface EffortScoreResult {
  analysis: AiConversationAnalysis;
  dimensions: ScoreDimension[];
  totalScore: number;
  confidence: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

// Returns the 3rd-quartile (Q3, 75th percentile) of the provided scores.
// Scores are sorted ascending; Q3 is the value at index floor(0.75 * (n-1)).
function q3Score(scores: (number | null)[]): number {
  const vals = scores.filter((v): v is number => typeof v === "number" && !isNaN(v));
  if (vals.length === 0) return 0;
  const sorted = [...vals].sort((a, b) => a - b);
  const idx = Math.floor(0.75 * (sorted.length - 1));
  return clamp(sorted[idx], 0, 10);
}

function aggregateFromPromptScores(
  interactions: EffortScorerInput["aiInteractions"],
  rubric: EffortScorerInput["rubric"]
): EffortScoreResult {
  const scored = interactions.filter((i) => typeof i.engagementScore === "number");
  const N = interactions.length;

  // Track edit interactions
  const editInteractions = interactions.filter((i) => i.intent === "edit");
  const appliedEdits = editInteractions.filter((i) => i.editStatus === "APPLIED").length;
  const rejectedEdits = editInteractions.filter((i) => i.editStatus === "REJECTED").length;

  console.log(`[effort-scorer] Aggregating Q3 from ${scored.length}/${N} scored interactions`);

  const engagementQuality = q3Score(scored.map((i) => i.engagementScore));
  const criticalThinking = q3Score(scored.map((i) => i.criticalThinkingScore));
  const domainKnowledge = q3Score(scored.map((i) => i.domainKnowledgeScore));
  const revisionIntegration = q3Score(scored.map((i) => i.revisionIntegrationScore));

  console.log(`[effort-scorer] Q3 scores: engagementQuality=${engagementQuality} criticalThinking=${criticalThinking} domainKnowledge=${domainKnowledge} revisionIntegration=${revisionIntegration}`);

  // Build tag frequency map across all scored interactions
  const tagFrequencyMap: Record<string, number> = {};
  for (const r of rubric) tagFrequencyMap[r.dimension] = 0;
  for (const i of scored) {
    if (i.knowledgeFacts) {
      try {
        const dims: string[] = JSON.parse(i.knowledgeFacts);
        for (const d of dims) {
          if (d in tagFrequencyMap) tagFrequencyMap[d]++;
        }
      } catch { /* ignore */ }
    }
  }

  // Collect all rubric dimensions demonstrated (for conceptsDemonstrated)
  const allFacts = new Set<string>();
  for (const key of Object.keys(tagFrequencyMap)) {
    if (tagFrequencyMap[key] > 0) allFacts.add(key);
  }

  // Build rationale from individual rationales — uses same keys as scoreRationale JSON
  const buildRationale = (dim: string) => {
    const rationales: string[] = [];
    for (const i of scored.slice(-3)) {
      if (i.scoreRationale) {
        try {
          const r = JSON.parse(i.scoreRationale);
          const key = dim as keyof typeof r;
          if (r[key]?.rationale) rationales.push(r[key].rationale);
        } catch { /* ignore */ }
      }
    }
    return rationales.length > 0 ? `Q3 (75th percentile) of ${scored.length} prompt scores. Recent: ${rationales.join(" ")}` : `Q3 (75th percentile) of ${scored.length} prompt scores.`;
  };

  // Generate verdict
  const verdict = `${N} interactions scored. Q3 scores — Engagement ${engagementQuality}/10, Critical Thinking ${criticalThinking}/10, Domain Knowledge ${domainKnowledge}/10, Revision Integration ${revisionIntegration}/10.`;

  // Generate warning flags
  const warningFlags: string[] = [];
  if (N >= 10 && criticalThinking <= 3) {
    warningFlags.push("High interaction volume but minimal critical thinking — likely reliance on raw AI output.");
  }
  if (N >= 5 && engagementQuality < 4 && criticalThinking < 4 && domainKnowledge < 4 && revisionIntegration < 4) {
    warningFlags.push("Uniformly low scores across all dimensions — review interactions manually.");
  }

  const editNarrative = editInteractions.length > 0 ? ` AI edit usage: ${appliedEdits} applied, ${rejectedEdits} rejected.` : "";

  const analysis: AiConversationAnalysis = {
    engagementQuality: { score: engagementQuality, rationale: buildRationale("engagementQuality"), evidence: [] },
    criticalThinking: { score: criticalThinking, rationale: buildRationale("criticalThinking"), evidence: [] },
    domainKnowledge: { score: domainKnowledge, rationale: buildRationale("domainKnowledge"), evidence: [], conceptsDemonstrated: Array.from(allFacts) },
    revisionIntegration: { score: revisionIntegration, rationale: buildRationale("revisionIntegration"), evidence: [] },
    overallNarrative: `Scores aggregated from ${scored.length} individually-scored prompts using the Q3 (75th percentile) formula.${editNarrative}`,
    verdict,
    warningFlags,
    tagFrequencyMap,
  };

  return {
    analysis,
    dimensions: [
      { dimension: "Engagement Quality", score: engagementQuality, maxScore: 10, rationale: analysis.engagementQuality.rationale },
      { dimension: "Critical Thinking", score: criticalThinking, maxScore: 10, rationale: analysis.criticalThinking.rationale },
      { dimension: "Domain Knowledge", score: domainKnowledge, maxScore: 10, rationale: analysis.domainKnowledge.rationale },
      { dimension: "Revision Integration", score: revisionIntegration, maxScore: 10, rationale: analysis.revisionIntegration.rationale },
    ],
    totalScore: engagementQuality + criticalThinking + domainKnowledge + revisionIntegration,
    confidence: Math.min(0.9, 0.5 + scored.length * 0.05),
  };
}

function computeRefinementRate(drafts: EffortScorerInput["drafts"]): number {
  const sorted = [...drafts].sort((a, b) => a.version - b.version);
  const aiApply = sorted.filter((d) => d.source === "AI_APPLY");
  if (aiApply.length === 0) return 0;

  let refined = 0;
  for (const d of aiApply) {
    const idx = sorted.findIndex((x) => x.version === d.version);
    const nextManual = sorted.slice(idx + 1).find((x) => x.source === "MANUAL" && !x.isAutoSave);
    if (nextManual && Math.abs(nextManual.content.length - d.content.length) > 20) refined++;
  }
  return Math.round((refined / aiApply.length) * 100);
}

export async function scoreEffort(input: EffortScorerInput): Promise<EffortScoreResult> {
  const scoredCount = input.aiInteractions.filter((i) => typeof i.engagementScore === "number").length;
  const totalCount = input.aiInteractions.length;

  console.log(`[effort-scorer] scoreEffort called: ${totalCount} interactions, ${scoredCount} scored`);

  if (totalCount === 0) {
    console.warn("[effort-scorer] No AI interactions — returning zero scores");
    const zeroAnalysis: AiConversationAnalysis = {
      engagementQuality: { score: 0, rationale: "No AI interactions recorded.", evidence: [] },
      criticalThinking: { score: 0, rationale: "No AI interactions recorded.", evidence: [] },
      domainKnowledge: { score: 0, rationale: "No AI interactions recorded.", evidence: [], conceptsDemonstrated: [] },
      revisionIntegration: { score: 0, rationale: "No AI interactions recorded.", evidence: [] },
      overallNarrative: "No AI interactions were recorded for this session.",
    };
    return {
      analysis: zeroAnalysis,
      dimensions: [
        { dimension: "Engagement Quality", score: 0, maxScore: 10, rationale: "No AI interactions recorded." },
        { dimension: "Critical Thinking", score: 0, maxScore: 10, rationale: "No AI interactions recorded." },
        { dimension: "Domain Knowledge", score: 0, maxScore: 10, rationale: "No AI interactions recorded." },
        { dimension: "Revision Integration", score: 0, maxScore: 10, rationale: "No AI interactions recorded." },
      ],
      totalScore: 0,
      confidence: 1.0,
    };
  }

  if (scoredCount === 0) {
    console.error(`[effort-scorer] ${totalCount} interactions exist but NONE are scored — prompt scoring may have failed`);
  }

  const result = aggregateFromPromptScores(input.aiInteractions, input.rubric);
  const refinementRate = computeRefinementRate(input.drafts);
  if (refinementRate > 0) {
    result.analysis.overallNarrative = `${result.analysis.overallNarrative} Post-apply manual refinement rate: ${refinementRate}%.`;
  }
  return result;
}
