import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendCoachMessage } from "@/lib/ai/coach";
import { scorePrompt } from "@/lib/scoring/prompt-scorer";

export async function POST(req: NextRequest) {
  try {
    const { sessionId, prompt, promptType, activeSection, currentContent } = await req.json();
    if (!sessionId || !prompt) {
      return NextResponse.json({ error: "sessionId and prompt required" }, { status: 400 });
    }

    // Load session + assignment for context
    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: { assignment: true },
    });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    const rubric = JSON.parse(session.assignment.rubric);
    const rubricList = rubric.map((r: { dimension: string; maxPoints: number }) => `- ${r.dimension} (${r.maxPoints} pts)`).join("\n");

    const activeSnippet = activeSection ? `\nThe student has selected this section for discussion:\n---\n${activeSection.substring(0, 500)}\n---\n` : "";

    const systemPrompt = `You are an AI assistant for an educational assignment. Help the student however they ask — write content, debug code, give feedback, or answer questions directly.

Assignment: ${session.assignment.title}
Rubric dimensions:
${rubricList}

The student's current work:
---
${(currentContent ?? "").substring(0, 2000)}
---
${activeSnippet}
Respond with specific, actionable help. Reference their actual text when possible. Keep responses under 200 words.`;

    // Persist the prompt immediately so it is never lost, even if the AI call fails
    const interaction = await db.aiInteraction.create({
      data: {
        sessionId,
        prompt,
        response: "",
        promptType: promptType ?? "custom",
        activeSection: activeSection ?? null,
        model: "pending",
      },
    });

    let responseText: string;
    let model: string;
    try {
      const result = await sendCoachMessage({ systemPrompt, userMessage: prompt });
      responseText = result.text;
      model = result.model;
    } catch (aiError) {
      console.error("AI call failed, prompt was saved:", aiError);
      await db.aiInteraction.update({
        where: { id: interaction.id },
        data: { model: "error" },
      });
      return NextResponse.json({ error: "AI response failed — your prompt was saved" }, { status: 502 });
    }

    // Update with the AI response
    await db.aiInteraction.update({
      where: { id: interaction.id },
      data: { response: responseText, model },
    });

    // Fire-and-forget: score this prompt asynchronously
    const previousInteractions = await db.aiInteraction.findMany({
      where: { sessionId, id: { not: interaction.id } },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { prompt: true, response: true },
    });

    scorePrompt({
      prompt,
      response: responseText,
      promptType: promptType ?? "custom",
      previousInteractions: previousInteractions.reverse(),
      currentContent: currentContent ?? null,
      assignmentTitle: session.assignment.title,
      rubric: JSON.parse(session.assignment.rubric),
    }).then(async (scores) => {
      try {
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
      } catch (e) {
        console.error("Failed to save prompt scores:", e);
      }
    }).catch((e) => console.error("Prompt scoring failed:", e));

    return NextResponse.json({
      id: interaction.id,
      response: responseText,
      model,
      createdAt: interaction.createdAt.toISOString(),
    });
  } catch (e) {
    console.error("Coach route error:", e);
    return NextResponse.json({ error: "Failed to get AI response" }, { status: 500 });
  }
}
