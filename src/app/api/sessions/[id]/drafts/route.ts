import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const drafts = await db.draft.findMany({
      where: { sessionId: params.id },
      orderBy: { version: "asc" },
    });

    return NextResponse.json(
      drafts.map((d) => ({
        id: d.id,
        version: d.version,
        content: d.content,
        isAutoSave: d.isAutoSave,
        source: d.source,
        createdAt: d.createdAt.toISOString(),
      }))
    );
  } catch {
    return NextResponse.json({ error: "Failed to fetch drafts" }, { status: 500 });
  }
}
