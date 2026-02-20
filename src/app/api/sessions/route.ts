import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const { assignmentId } = await req.json();
    if (!assignmentId) return NextResponse.json({ error: "assignmentId required" }, { status: 400 });

    // Check if session already exists for this learner + assignment
    const existing = await db.session.findFirst({
      where: { assignmentId, learnerId: userId, status: "ACTIVE" },
    });
    if (existing) {
      return NextResponse.json({ id: existing.id, assignmentId, status: existing.status, startedAt: existing.startedAt.toISOString() });
    }

    const session = await db.session.create({
      data: { assignmentId, learnerId: userId, status: "ACTIVE" },
    });

    // Auto-create Draft 0
    await db.draft.create({
      data: { sessionId: session.id, version: 0, content: "", isAutoSave: false },
    });

    return NextResponse.json(
      { id: session.id, assignmentId, status: session.status, startedAt: session.startedAt.toISOString() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}
