import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { sessionId, content, sections, isAutoSave } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "sessionId required" }, { status: 400 });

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
        },
      });
    });

    return NextResponse.json(
      { id: draft.id, version: draft.version, isAutoSave: draft.isAutoSave, createdAt: draft.createdAt.toISOString() },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save draft" }, { status: 500 });
  }
}
