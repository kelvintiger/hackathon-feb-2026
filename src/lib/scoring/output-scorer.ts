import Anthropic from "@anthropic-ai/sdk";
import type { RubricDimension, ScoreDimension } from "@/types";

const FALLBACK_SCORE_RATIOS: Record<number, number> = {
  5: 0.75,
  4: 0.70,
  3: 0.65,
};

export async function scoreOutput({
  content,
  rubric,
  assignmentTitle,
}: {
  content: string;
  rubric: RubricDimension[];
  assignmentTitle: string;
}): Promise<{ dimensions: ScoreDimension[]; confidence: number }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return fallbackOutputScore(rubric);
  }

  const client = new Anthropic({ apiKey });

  const prompt = `Score the following student submission against the rubric below.
Return ONLY valid JSON, no other text.

Assignment: ${assignmentTitle}

Rubric:
${JSON.stringify(rubric, null, 2)}

Student submission:
---
${content.substring(0, 3000)}
---

Return this exact JSON structure:
{
  "dimensions": [
    {
      "dimension": "<exact dimension name from rubric>",
      "score": <integer between 0 and maxPoints>,
      "maxScore": <maxPoints from rubric>,
      "rationale": "<1-2 sentence explanation referencing the work>",
      "excerpts": ["<brief quote from submission, if applicable>"]
    }
  ],
  "confidence": <float between 0 and 1>
}`;

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      dimensions: parsed.dimensions as ScoreDimension[],
      confidence: parsed.confidence ?? 0.7,
    };
  } catch {
    return fallbackOutputScore(rubric);
  }
}

function fallbackOutputScore(rubric: RubricDimension[]): { dimensions: ScoreDimension[]; confidence: number } {
  return {
    dimensions: rubric.map((r) => ({
      dimension: r.dimension,
      score: Math.round(r.maxPoints * 0.7),
      maxScore: r.maxPoints,
      rationale: "Automated scoring unavailable. This is a default suggested score for review.",
      excerpts: [],
    })),
    confidence: 0.4,
  };
}
