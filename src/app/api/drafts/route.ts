import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const { sessionId, content, sections, isAutoSave } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 });
    const session = await db.session.findUnique({
      where: { id: sessionId },
      select: { learnerId: true, status: true },
    });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });
    if (session.learnerId !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (session.status !== "ACTIVE") return NextResponse.json({ error: "Session is not active" }, { status: 400 });

    // Wrap version increment + create in a transaction to prevent race conditions
    const draft = await db.$transaction(async (tx) => {
      const lastDraft = await tx.draft.findFirst({
        where: { sessionId },
        orderBy: { version: "desc" },
      });

      const version = lastDraft ? lastDraft.version + 1 : 0;

      return tx.draft.create({
        data: {
          sessionId,
          version,
          content: content ?? "",
          sections: sections ? JSON.stringify(sections) : null,
          isAutoSave: isAutoSave ?? false,
          source: isAutoSave ? "AUTOSAVE" : "MANUAL",
        },
      });
    });

    return NextResponse.json(
      {
        id: draft.id,
        version: draft.version,
        isAutoSave: draft.isAutoSave,
        source: draft.source,
        createdAt: draft.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save draft" }, { status: 500 });
  }
}
