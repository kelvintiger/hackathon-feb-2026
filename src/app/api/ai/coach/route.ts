import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sendCoachMessage } from "@/lib/ai/coach";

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

    const systemPrompt = `You are an AI ${session.assignment.aiMode === "COACH" ? "writing/coding coach" : "assistant"} for an educational assignment.
Your role is to help the student improve their work through guidance${session.assignment.aiMode === "COACH" ? ", NOT by writing content for them" : ""}.

Assignment: ${session.assignment.title}
Rubric dimensions:
${rubricList}

AI Mode: ${session.assignment.aiMode} — ${session.assignment.aiMode === "COACH" ? "Give guidance and ask questions, do not write content for the student." : "You may help more directly."}

The student's current work:
---
${(currentContent ?? "").substring(0, 2000)}
---

Respond with specific, constructive feedback. Reference their actual text when possible. Keep responses under 200 words.`;

    const { text: responseText, model } = await sendCoachMessage({ systemPrompt, userMessage: prompt });

    // Log interaction
    const interaction = await db.aiInteraction.create({
      data: {
        sessionId,
        prompt,
        response: responseText,
        promptType: promptType ?? "custom",
        activeSection: activeSection ?? null,
        model,
      },
    });

    return NextResponse.json({
      id: interaction.id,
      response: responseText,
      model,
      createdAt: interaction.createdAt.toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Failed to get AI response" }, { status: 500 });
  }
}
