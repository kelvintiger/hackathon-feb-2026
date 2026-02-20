import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const { sessionId, interactionId, proposalId } = await req.json();
    if (!sessionId || !interactionId) {
      return NextResponse.json({ error: "sessionId and interactionId required" }, { status: 400 });
    }

    const interaction = await db.aiInteraction.findUnique({
      where: { id: interactionId },
      include: { session: { select: { id: true, learnerId: true, status: true } } },
    });

    if (!interaction || interaction.sessionId !== sessionId) {
      return NextResponse.json({ error: "Interaction not found" }, { status: 404 });
    }
    if (interaction.session.learnerId !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (interaction.session.status !== "ACTIVE") return NextResponse.json({ error: "Session is not active" }, { status: 400 });
    if (interaction.intent !== "edit") return NextResponse.json({ error: "Interaction is not an edit proposal" }, { status: 400 });
    if (interaction.editStatus === "APPLIED") return NextResponse.json({ error: "Proposal already applied" }, { status: 409 });
    if (interaction.editStatus === "REJECTED") return NextResponse.json({ error: "Proposal already rejected" }, { status: 409 });

    const payload = interaction.agentPayload ? JSON.parse(interaction.agentPayload) : null;
    if (proposalId && payload?.proposalId && proposalId !== payload.proposalId) {
      return NextResponse.json({ error: "proposalId does not match interaction payload" }, { status: 400 });
    }
    const proposedContent = payload?.proposedContent;
    if (typeof proposedContent !== "string") {
      return NextResponse.json({ error: "Invalid proposal payload" }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      const lastDraft = await tx.draft.findFirst({
        where: { sessionId },
        orderBy: { version: "desc" },
      });
      const version = (lastDraft?.version ?? -1) + 1;

      const draft = await tx.draft.create({
        data: {
          sessionId,
          version,
          content: proposedContent,
          isAutoSave: false,
          source: "AI_APPLY",
          sourceInteractionId: interactionId,
        },
      });

      await tx.aiInteraction.update({
        where: { id: interactionId },
        data: {
          editStatus: "APPLIED",
          appliedDraftId: draft.id,
          appliedAt: new Date(),
        },
      });

      return draft;
    });

    return NextResponse.json({
      status: "APPLIED",
      draft: {
        id: result.id,
        version: result.version,
        source: result.source,
        createdAt: result.createdAt.toISOString(),
      },
      content: result.content,
    });
  } catch {
    return NextResponse.json({ error: "Failed to apply proposal" }, { status: 500 });
  }
}
