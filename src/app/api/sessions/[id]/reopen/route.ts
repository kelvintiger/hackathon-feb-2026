import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await db.session.findUnique({
      where: { id: params.id },
      include: { assignment: { select: { dueDate: true } } },
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    if (session.status === "REVIEWED") {
      return NextResponse.json({ error: "Cannot reopen a reviewed submission" }, { status: 400 });
    }

    if (session.status === "ACTIVE") {
      return NextResponse.json({ error: "Session is already active" }, { status: 400 });
    }

    if (session.assignment.dueDate && new Date() > session.assignment.dueDate) {
      return NextResponse.json({ error: "Cannot reopen after the due date" }, { status: 400 });
    }

    const updated = await db.session.update({
      where: { id: params.id },
      data: { status: "ACTIVE", submittedAt: null },
    });

    return NextResponse.json({
      id: updated.id,
      status: updated.status,
    });
  } catch {
    return NextResponse.json({ error: "Failed to reopen session" }, { status: 500 });
  }
}
