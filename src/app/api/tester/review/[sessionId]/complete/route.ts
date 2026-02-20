import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(_req: NextRequest, { params }: { params: { sessionId: string } }) {
  try {
    const session = await db.session.update({
      where: { id: params.sessionId },
      data: { status: "REVIEWED" },
    });

    return NextResponse.json({ status: session.status });
  } catch {
    return NextResponse.json({ error: "Failed to mark reviewed" }, { status: 500 });
  }
}
