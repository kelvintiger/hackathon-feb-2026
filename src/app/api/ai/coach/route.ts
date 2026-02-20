import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { db } from "@/lib/db";
import { sendCoachEditProposal, sendCoachMessage } from "@/lib/ai/coach";
import { scorePrompt } from "@/lib/scoring/prompt-scorer";
import type { AiEditProposal } from "@/types";

function getModeInstruction(aiMode: string): string {
  switch (aiMode) {
    case "COACH":
      return "Mode: COACH. Do not complete the student's task for them. Prioritize questions, critique, hints, and next steps over full rewrites.";
    case "ASSIST":
      return "Mode: ASSIST. You may give direct help and concrete rewrite suggestions, but keep explanations brief and practical.";
    case "OPEN":
      return "Mode: OPEN. Help directly as requested, including concrete rewrites or code changes.";
    default:
      return "Mode: COACH. Prioritize guidance and learning-oriented support.";
  }
}

function getTypeInstruction(assignmentType: string): string {
  switch (assignmentType) {
    case "CODING":
      return "Assignment type: CODING. Prefer code-first help. Provide code and technical debugging/testing guidance. Keep outputs consistent with the learner's programming task.";
    case "WRITING":
      return "Assignment type: WRITING. Provide prose/text writing help only. Do not respond with programming code or code blocks.";
    case "DOC":
      return "Assignment type: DOC. Provide professional document writing help only. Do not respond with programming code or code blocks.";
    default:
      return "Match the assignment type and produce the appropriate artifact format.";
  }
}

type ClassifiedIntent = "ask" | "edit_selection" | "edit_draft";

function inferRequestIntentFallback(promptType: string | undefined, prompt: string, hasSelection: boolean): ClassifiedIntent {
  if (promptType === "edit_selection") return "edit_selection";
  if (promptType === "edit_draft") return "edit_draft";
  const lower = prompt.toLowerCase();
  if (lower.startsWith("/edit") || lower.startsWith("/fix")) return hasSelection ? "edit_selection" : "edit_draft";
  if (/\b(edit|rewrite|refactor|fix|change|update|polish|clean up|improve this|tighten)\b/.test(lower)) {
    return hasSelection ? "edit_selection" : "edit_draft";
  }
  return "ask";
}

async function classifyIntentWithOpenAi({
  prompt,
  assignmentType,
  hasSelection,
}: {
  prompt: string;
  assignmentType: string;
  hasSelection: boolean;
}): Promise<ClassifiedIntent | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const client = new OpenAI({ apiKey });
    const model = process.env.OPENAI_INTENT_MODEL || "gpt-4.1-nano-2025-04-14";
    const response = await client.chat.completions.create({
      model,
      temperature: 0,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "coach_intent_classification",
          strict: true,
          schema: {
            type: "object",
            properties: {
              intent: { type: "string", enum: ["ask", "edit_selection", "edit_draft"] },
              confidence: { type: "number" },
              reason: { type: "string" },
            },
            required: ["intent", "confidence", "reason"],
            additionalProperties: false,
          },
        },
      },
      messages: [
        {
          role: "system",
          content:
            "Classify intent for an educational AI coach request. Return only schema-valid JSON. " +
            "Use edit_selection when user asks to transform selected text/code. " +
            "Use edit_draft when user asks for direct rewrite/refactor/fix of whole draft. " +
            "Use ask for explanation, critique, hints, or analysis without direct rewrite output.",
        },
        {
          role: "user",
          content: `Assignment type: ${assignmentType}
Has selected text: ${hasSelection ? "yes" : "no"}
User prompt:
${prompt}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content) as { intent?: ClassifiedIntent; confidence?: number };
    if (!parsed.intent) return null;
    if (parsed.intent === "edit_selection" && !hasSelection) return "edit_draft";
    return parsed.intent;
  } catch (e) {
    console.error("Intent classifier failed:", e);
    return null;
  }
}

async function resolveRequestIntent({
  intent,
  promptType,
  prompt,
  assignmentType,
  hasSelection,
}: {
  intent: unknown;
  promptType: string | undefined;
  prompt: string;
  assignmentType: string;
  hasSelection: boolean;
}): Promise<{ requestIntent: "ask" | "edit"; editTarget: "selection" | "draft" | null }> {
  // Hard overrides
  if (promptType === "edit_selection") return { requestIntent: "edit", editTarget: "selection" };
  if (promptType === "edit_draft") return { requestIntent: "edit", editTarget: "draft" };
  if (intent === "edit") return { requestIntent: "edit", editTarget: hasSelection ? "selection" : "draft" };

  // Auto mode: classifier first, fallback heuristic
  const classified = await classifyIntentWithOpenAi({ prompt, assignmentType, hasSelection });
  const resolved = classified ?? inferRequestIntentFallback(promptType, prompt, hasSelection);

  if (resolved === "ask") return { requestIntent: "ask", editTarget: null };
  if (resolved === "edit_selection") return { requestIntent: "edit", editTarget: "selection" };
  return { requestIntent: "edit", editTarget: "draft" };
}

export async function POST(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const {
      sessionId,
      prompt,
      promptType,
      activeSection,
      currentContent,
      intent,
      selection,
      language,
    } = await req.json();
    if (!sessionId || !prompt) {
      return NextResponse.json({ error: "sessionId and prompt required" }, { status: 400 });
    }

    // Load session + assignment for context
    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: { assignment: true },
    });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
    if (session.learnerId !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (session.status !== "ACTIVE") return NextResponse.json({ error: "Session is not active" }, { status: 400 });

    const rubric = JSON.parse(session.assignment.rubric);
    const rubricList = rubric.map((r: { dimension: string; maxPoints: number }) => `- ${r.dimension} (${r.maxPoints} pts)`).join("\n");
    const modeInstruction = getModeInstruction(session.assignment.aiMode);
    const typeInstruction = getTypeInstruction(session.assignment.type);
    const hasSelection = !!selection?.trim() || !!activeSection?.trim();
    const { requestIntent, editTarget } = await resolveRequestIntent({
      intent,
      promptType,
      prompt,
      assignmentType: session.assignment.type,
      hasSelection,
    });

    const activeSnippet = activeSection ? `\nThe student has selected this section for discussion:\n---\n${activeSection.substring(0, 500)}\n---\n` : "";

    const systemPrompt = `You are an AI assistant for an educational assignment.
${modeInstruction}
${typeInstruction}
Current user intent: ${requestIntent}.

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
        intent: requestIntent,
        promptType: promptType ?? "custom",
        activeSection: activeSection ?? null,
        model: "pending",
      },
    });

    let responseText: string;
    let model: string;
    let proposal: AiEditProposal | null = null;

    try {
      if (requestIntent === "edit") {
        const resolvedEditTarget: "selection" | "draft" = editTarget ?? (hasSelection ? "selection" : "draft");
        const edit = await sendCoachEditProposal({
          systemPrompt,
          userMessage: prompt,
          currentContent: currentContent ?? "",
          selection,
          language,
          target: resolvedEditTarget,
          assignmentType: session.assignment.type,
        });
        responseText = edit.assistantMessage;
        model = edit.model;
        proposal = {
          proposalId: "",
          target: edit.proposal.target,
          originalSelection: edit.proposal.originalSelection,
          summary: edit.proposal.summary,
          proposedContent: edit.proposal.proposedContent,
          learningNudge: edit.proposal.learningNudge,
          diffStats: {
            charsAdded: Math.max(0, edit.proposal.proposedContent.length - (currentContent ?? "").length),
            charsRemoved: Math.max(0, (currentContent ?? "").length - edit.proposal.proposedContent.length),
          },
        };
      } else {
        const chat = await sendCoachMessage({ systemPrompt, userMessage: prompt });
        responseText = chat.text;
        model = chat.model;
      }
    } catch (aiError) {
      console.error("AI call failed, prompt was saved:", aiError);
      await db.aiInteraction.update({
        where: { id: interaction.id },
        data: { model: "error" },
      });
      return NextResponse.json({ error: "AI response failed — your prompt was saved" }, { status: 502 });
    }

    // Update with the AI response + edit fields
    await db.aiInteraction.update({
      where: { id: interaction.id },
      data: {
        response: responseText,
        model,
        agentPayload: proposal ? JSON.stringify(proposal) : null,
        editStatus: proposal ? "PROPOSED" : null,
      },
    });

    if (proposal) {
      proposal.proposalId = `prop_${interaction.id}`;
      await db.aiInteraction.update({
        where: { id: interaction.id },
        data: { agentPayload: JSON.stringify(proposal) },
      });
    }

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
      assistantMessage: responseText,
      intent: requestIntent,
      proposal,
      model,
      createdAt: interaction.createdAt.toISOString(),
    });
  } catch (e) {
    console.error("Coach route error:", e);
    return NextResponse.json({ error: "Failed to get AI response" }, { status: 500 });
  }
}
