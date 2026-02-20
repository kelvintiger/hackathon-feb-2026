import { getProvider, hasAiProvider } from "@/lib/ai";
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

function fallbackEffortScore(
  interactions: EffortScorerInput["aiInteractions"],
  reflection: string | null
): EffortScoreResult {
  const count = interactions.length;
  const reflectionWords = (reflection ?? "").split(" ").filter(Boolean).length;

  const engagement = Math.min(10, Math.round(count * 1.5));
  const critical = Math.min(10, Math.round(count * 0.8));
  const domain = Math.min(10, Math.round(count * 0.6 + reflectionWords * 0.1));
  const revision = Math.min(10, Math.round(count * 0.5));

  const analysis: AiConversationAnalysis = {
    engagementQuality: { score: engagement, rationale: "Heuristic: based on interaction count.", evidence: [] },
    criticalThinking: { score: critical, rationale: "Heuristic: based on interaction count.", evidence: [] },
    domainKnowledge: { score: domain, rationale: "Heuristic: based on interaction count and reflection length.", evidence: [], conceptsDemonstrated: [] },
    revisionIntegration: { score: revision, rationale: "Heuristic: based on interaction count.", evidence: [] },
    overallNarrative: "AI-powered analysis unavailable. Scores are heuristic estimates.",
  };

  return {
    analysis,
    dimensions: [
      { dimension: "Engagement Quality", score: engagement, maxScore: 10, rationale: analysis.engagementQuality.rationale },
      { dimension: "Critical Thinking", score: critical, maxScore: 10, rationale: analysis.criticalThinking.rationale },
      { dimension: "Domain Knowledge", score: domain, maxScore: 10, rationale: analysis.domainKnowledge.rationale },
      { dimension: "Revision Integration", score: revision, maxScore: 10, rationale: analysis.revisionIntegration.rationale },
    ],
    totalScore: engagement + critical + domain + revision,
    confidence: 0.3,
  };
}

function aggregateFromPromptScores(interactions: EffortScorerInput["aiInteractions"]): EffortScoreResult {
  const scored = interactions.filter((i) => i.engagementScore !== null);
  const editInteractions = interactions.filter((i) => i.intent === "edit");
  const appliedEdits = editInteractions.filter((i) => i.editStatus === "APPLIED").length;
  const rejectedEdits = editInteractions.filter((i) => i.editStatus === "REJECTED").length;

  const avg = (fn: (i: typeof scored[0]) => number | null) => {
    const vals = scored.map(fn).filter((v): v is number => v !== null);
    return vals.length > 0 ? clamp(vals.reduce((a, b) => a + b, 0) / vals.length, 0, 10) : 5;
  };

  const engagement = avg((i) => i.engagementScore);
  const critical = avg((i) => i.criticalThinkingScore);
  const domain = avg((i) => i.domainKnowledgeScore);
  const revision = avg((i) => i.revisionIntegrationScore);

  // Collect all knowledge facts, deduplicated
  const allFacts = new Set<string>();
  for (const i of scored) {
    if (i.knowledgeFacts) {
      try {
        const facts: string[] = JSON.parse(i.knowledgeFacts);
        facts.forEach((f) => allFacts.add(f));
      } catch { /* ignore */ }
    }
  }

  // Build rationale from individual rationales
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
    return rationales.length > 0 ? `Aggregated from ${scored.length} prompt scores. Recent: ${rationales.join(" ")}` : `Aggregated from ${scored.length} prompt scores.`;
  };

  const analysis: AiConversationAnalysis = {
    engagementQuality: { score: engagement, rationale: buildRationale("engagement"), evidence: [] },
    criticalThinking: { score: critical, rationale: buildRationale("criticalThinking"), evidence: [] },
    domainKnowledge: { score: domain, rationale: buildRationale("domainKnowledge"), evidence: [], conceptsDemonstrated: Array.from(allFacts) },
    revisionIntegration: { score: revision, rationale: buildRationale("revisionIntegration"), evidence: [] },
    overallNarrative: `Scores aggregated from ${scored.length} individually-scored prompts.${editInteractions.length > 0 ? ` AI edit usage: ${appliedEdits} applied, ${rejectedEdits} rejected.` : ""}`,
  };

  return {
    analysis,
    dimensions: [
      { dimension: "Engagement Quality", score: engagement, maxScore: 10, rationale: analysis.engagementQuality.rationale },
      { dimension: "Critical Thinking", score: critical, maxScore: 10, rationale: analysis.criticalThinking.rationale },
      { dimension: "Domain Knowledge", score: domain, maxScore: 10, rationale: analysis.domainKnowledge.rationale },
      { dimension: "Revision Integration", score: revision, maxScore: 10, rationale: analysis.revisionIntegration.rationale },
    ],
    totalScore: engagement + critical + domain + revision,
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
  if (input.aiInteractions.length === 0) {
    return fallbackEffortScore(input.aiInteractions, input.reflection);
  }

  // Check if any prompts have been scored
  const scoredCount = input.aiInteractions.filter((i) => i.engagementScore !== null).length;

  if (scoredCount > 0) {
    const result = aggregateFromPromptScores(input.aiInteractions);
    const refinementRate = computeRefinementRate(input.drafts);
    if (refinementRate > 0) {
      result.analysis.overallNarrative = `${result.analysis.overallNarrative} Post-apply manual refinement rate: ${refinementRate}%.`;
    }
    return result;
  }

  // Fallback: no prompts scored yet, use heuristic
  if (!hasAiProvider()) {
    return fallbackEffortScore(input.aiInteractions, input.reflection);
  }

  // Legacy AI call for when no per-prompt scores exist yet
  const transcript = buildConversationTranscript(input.aiInteractions);
  const progression = buildDraftProgression(input.drafts);

  const systemPrompt = `You are an educational assessment expert analyzing how a student engaged with an AI tutor during an assignment. Evaluate the LEARNER's prompts and behavior, not the AI's responses.`;

  const userPrompt = `Assignment: ${input.assignmentTitle}

## Conversation Transcript
${transcript}

## Draft Progression
${progression}

${input.reflection ? `## Student Reflection\n${input.reflection.substring(0, 500)}` : ""}

Score the learner on these four dimensions (each 0-10). Return ONLY valid JSON:

{
  "engagementQuality": { "score": <0-10>, "rationale": "<1-2 sentences>", "evidence": ["<quote>"] },
  "criticalThinking": { "score": <0-10>, "rationale": "<1-2 sentences>", "evidence": ["<quote>"] },
  "domainKnowledge": { "score": <0-10>, "rationale": "<1-2 sentences>", "evidence": ["<quote>"], "conceptsDemonstrated": ["<concept>"] },
  "revisionIntegration": { "score": <0-10>, "rationale": "<1-2 sentences>", "evidence": ["<quote>"] },
  "overallNarrative": "<2-3 sentence summary>",
  "confidence": <0.0-1.0>
}`;

  const provider = getProvider();

  try {
    const response = await provider.complete({
      maxTokens: 1500,
      systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const jsonMatch = response.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonMatch[0]);

    const engagement = clamp(parsed.engagementQuality?.score ?? 5, 0, 10);
    const critical = clamp(parsed.criticalThinking?.score ?? 5, 0, 10);
    const domain = clamp(parsed.domainKnowledge?.score ?? 5, 0, 10);
    const revision = clamp(parsed.revisionIntegration?.score ?? 5, 0, 10);

    const analysis: AiConversationAnalysis = {
      engagementQuality: { score: engagement, rationale: parsed.engagementQuality?.rationale ?? "", evidence: parsed.engagementQuality?.evidence ?? [] },
      criticalThinking: { score: critical, rationale: parsed.criticalThinking?.rationale ?? "", evidence: parsed.criticalThinking?.evidence ?? [] },
      domainKnowledge: {
        score: domain,
        rationale: parsed.domainKnowledge?.rationale ?? "",
        evidence: parsed.domainKnowledge?.evidence ?? [],
        conceptsDemonstrated: parsed.domainKnowledge?.conceptsDemonstrated ?? [],
      },
      revisionIntegration: { score: revision, rationale: parsed.revisionIntegration?.rationale ?? "", evidence: parsed.revisionIntegration?.evidence ?? [] },
      overallNarrative: parsed.overallNarrative ?? "",
    };

    return {
      analysis,
      dimensions: [
        { dimension: "Engagement Quality", score: engagement, maxScore: 10, rationale: analysis.engagementQuality.rationale },
        { dimension: "Critical Thinking", score: critical, maxScore: 10, rationale: analysis.criticalThinking.rationale },
        { dimension: "Domain Knowledge", score: domain, maxScore: 10, rationale: analysis.domainKnowledge.rationale },
        { dimension: "Revision Integration", score: revision, maxScore: 10, rationale: analysis.revisionIntegration.rationale },
      ],
      totalScore: engagement + critical + domain + revision,
      confidence: parsed.confidence ?? 0.7,
    };
  } catch {
    return fallbackEffortScore(input.aiInteractions, input.reflection);
  }
}

function buildConversationTranscript(
  interactions: EffortScorerInput["aiInteractions"],
  maxChars: number = 6000
): string {
  const lines: string[] = [];
  for (let i = 0; i < interactions.length; i++) {
    const ai = interactions[i];
    const promptSnippet = ai.prompt.substring(0, 300);
    const responseSnippet = ai.response.substring(0, 400);
    lines.push(`[${i + 1}] LEARNER: ${promptSnippet}`);
    lines.push(`    AI: ${responseSnippet}`);
    lines.push("");
  }
  const full = lines.join("\n");
  return full.length > maxChars ? full.substring(0, maxChars) + "\n[...truncated]" : full;
}

function buildDraftProgression(
  drafts: EffortScorerInput["drafts"],
  maxChars: number = 2000
): string {
  const manual = [...drafts].filter((d) => !d.isAutoSave).sort((a, b) => a.version - b.version);
  if (manual.length === 0) return "No manual drafts.";
  const lines = manual.map((d) => `Draft v${d.version}: ${d.content.substring(0, 200)}...`);
  const full = lines.join("\n\n");
  return full.length > maxChars ? full.substring(0, maxChars) + "\n[...truncated]" : full;
}
