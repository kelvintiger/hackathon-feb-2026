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
      include: { session: { select: { learnerId: true, status: true } } },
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

    await db.aiInteraction.update({
      where: { id: interactionId },
      data: { editStatus: "REJECTED" },
    });

    return NextResponse.json({ status: "REJECTED" });
  } catch {
    return NextResponse.json({ error: "Failed to reject proposal" }, { status: 500 });
  }
}
