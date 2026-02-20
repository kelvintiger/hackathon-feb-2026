import { getProvider, hasAiProvider } from "@/lib/ai";

interface PromptScorerInput {
  prompt: string;
  response: string;
  promptType: string | null;
  previousInteractions: { prompt: string; response: string }[];
  currentContent: string | null;
  assignmentTitle: string;
  rubric: { dimension: string; description: string; maxPoints: number }[];
}

export interface PromptScoreResult {
  engagementScore: number;
  criticalThinkingScore: number;
  domainKnowledgeScore: number;
  revisionIntegrationScore: number;
  rationale: {
    engagementQuality: { score: number; rationale: string };
    criticalThinking: { score: number; rationale: string };
    domainKnowledge: { score: number; rationale: string };
    revisionIntegration: { score: number; rationale: string };
  };
  knowledgeFacts: string[];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function fallbackPromptScore(prompt: string): PromptScoreResult {
  const words = prompt.split(" ").filter(Boolean).length;
  const hasQuestion = prompt.includes("?");
  const engagement = clamp(Math.min(words * 0.3 + (hasQuestion ? 2 : 0), 10), 0, 10);
  const critical = clamp(Math.min(words * 0.2, 10), 0, 10);
  const domain = clamp(Math.min(words * 0.15, 10), 0, 10);
  const revision = clamp(Math.min(words * 0.1, 10), 0, 10);

  const mkRationale = (score: number) => ({ score, rationale: "Heuristic: AI scoring unavailable." });

  return {
    engagementScore: engagement,
    criticalThinkingScore: critical,
    domainKnowledgeScore: domain,
    revisionIntegrationScore: revision,
    rationale: {
      engagementQuality: mkRationale(engagement),
      criticalThinking: mkRationale(critical),
      domainKnowledge: mkRationale(domain),
      revisionIntegration: mkRationale(revision),
    },
    knowledgeFacts: [],
  };
}

function buildSystemPrompt(rubric: PromptScorerInput["rubric"]): string {
  const dimensionList = rubric.map((r) => `- "${r.dimension}": ${r.description}`).join("\n");
  return `You are an educational assessment expert. Score this single student prompt based on the rubric below. Consider the conversation context provided.

Scoring dimensions (each 0-10):

- Engagement Quality:
  0-2: Copy-paste or minimal effort prompt
  3-5: Basic question, no reference to prior feedback
  6-8: Builds on previous AI response, iterates
  9-10: Sophisticated follow-up showing deep processing of feedback

- Critical Thinking:
  0-2: Accepts AI output without question
  3-5: Asks surface-level clarifications
  6-8: Compares alternatives, asks "why", evaluates tradeoffs
  9-10: Challenges AI reasoning, synthesizes multiple perspectives

- Domain Knowledge:
  0-2: No domain knowledge evident
  3-5: Uses basic terminology correctly
  6-8: Demonstrates understanding of key concepts, applies them
  9-10: Shows nuanced expertise, connects concepts across domains

- Revision Integration:
  0-2: No evidence of applying feedback
  3-5: Mentions feedback but doesn't apply
  6-8: Clearly references and applies specific AI suggestions
  9-10: Transforms AI feedback into original improvements, going beyond what was suggested

Assignment rubric dimensions (use EXACT names when classifying):
${dimensionList}

Identify which rubric dimensions the student's prompt/draft actively demonstrates mastery of. Use only the exact dimension names listed above. Return an empty array if none apply.

Return ONLY valid JSON:
{
  "engagementQuality": { "score": <0-10>, "rationale": "<1 sentence>" },
  "criticalThinking": { "score": <0-10>, "rationale": "<1 sentence>" },
  "domainKnowledge": { "score": <0-10>, "rationale": "<1 sentence>" },
  "revisionIntegration": { "score": <0-10>, "rationale": "<1 sentence>" },
  "demonstratedRubricDimensions": ["<exact dimension name>"]
}`;
}

export async function scorePrompt(input: PromptScorerInput): Promise<PromptScoreResult> {
  if (!hasAiProvider()) {
    return fallbackPromptScore(input.prompt);
  }

  const contextLines: string[] = [];
  for (const prev of input.previousInteractions.slice(-3)) {
    contextLines.push(`LEARNER: ${prev.prompt.substring(0, 200)}`);
    contextLines.push(`AI: ${prev.response.substring(0, 200)}`);
    contextLines.push("");
  }

  const userPrompt = `Assignment: ${input.assignmentTitle}

${contextLines.length > 0 ? `## Previous Context\n${contextLines.join("\n")}\n` : ""}## Current Prompt Being Scored
LEARNER: ${input.prompt.substring(0, 500)}

## AI Response (for context)
AI: ${input.response.substring(0, 500)}

${input.currentContent ? `## Student's Current Draft (excerpt)\n${input.currentContent.substring(0, 500)}` : ""}`;

  const provider = getProvider();

  try {
    const result = await provider.complete({
      systemPrompt: buildSystemPrompt(input.rubric),
      messages: [{ role: "user", content: userPrompt }],
    });

    const jsonMatch = result.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonMatch[0]);

    const engagement = clamp(parsed.engagementQuality?.score ?? 3, 0, 10);
    const critical = clamp(parsed.criticalThinking?.score ?? 3, 0, 10);
    const domain = clamp(parsed.domainKnowledge?.score ?? 3, 0, 10);
    const revision = clamp(parsed.revisionIntegration?.score ?? 3, 0, 10);

    console.log(`[prompt-scorer] Scored prompt: E=${engagement} C=${critical} D=${domain} R=${revision}`);

    return {
      engagementScore: engagement,
      criticalThinkingScore: critical,
      domainKnowledgeScore: domain,
      revisionIntegrationScore: revision,
      rationale: {
        engagementQuality: { score: engagement, rationale: parsed.engagementQuality?.rationale ?? "" },
        criticalThinking: { score: critical, rationale: parsed.criticalThinking?.rationale ?? "" },
        domainKnowledge: { score: domain, rationale: parsed.domainKnowledge?.rationale ?? "" },
        revisionIntegration: { score: revision, rationale: parsed.revisionIntegration?.rationale ?? "" },
      },
      knowledgeFacts: Array.isArray(parsed.demonstratedRubricDimensions) ? parsed.demonstratedRubricDimensions : [],
    };
  } catch {
    return fallbackPromptScore(input.prompt);
  }
}
