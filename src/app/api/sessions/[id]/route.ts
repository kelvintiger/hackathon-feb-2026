import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

function tryParseJson(value: string | null): unknown | null {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await db.session.findUnique({
      where: { id: params.id },
      include: {
        assignment: { include: { tester: true } },
        learner: true,
        drafts: { orderBy: { version: "asc" } },
        aiInteractions: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    return NextResponse.json({
      id: session.id,
      assignment: {
        id: session.assignment.id,
        title: session.assignment.title,
        description: session.assignment.description,
        type: session.assignment.type,
        rubric: JSON.parse(session.assignment.rubric),
        constraints: session.assignment.constraints,
        aiMode: session.assignment.aiMode,
        outputWeight: session.assignment.outputWeight,
        effortWeight: session.assignment.effortWeight,
      },
      learner: { id: session.learner.id, name: session.learner.name },
      status: session.status,
      reflection: session.reflection,
      drafts: session.drafts.map((d) => ({
        id: d.id,
        version: d.version,
        content: d.content,
        isAutoSave: d.isAutoSave,
        source: d.source,
        createdAt: d.createdAt.toISOString(),
      })),
      aiInteractions: session.aiInteractions.map((ai) => ({
        id: ai.id,
        prompt: ai.prompt,
        response: ai.response,
        intent: ai.intent,
        editStatus: ai.editStatus,
        proposal: tryParseJson(ai.agentPayload),
        appliedDraftId: ai.appliedDraftId,
        appliedAt: ai.appliedAt?.toISOString() ?? null,
        promptType: ai.promptType,
        activeSection: ai.activeSection,
        model: ai.model,
        createdAt: ai.createdAt.toISOString(),
      })),
      startedAt: session.startedAt.toISOString(),
      submittedAt: session.submittedAt?.toISOString() ?? null,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch session" }, { status: 500 });
  }
}
