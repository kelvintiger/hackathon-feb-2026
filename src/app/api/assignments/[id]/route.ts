import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const assignment = await db.assignment.findUnique({
      where: { id: params.id },
      include: { tester: true, _count: { select: { sessions: true } } },
    });

    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

    return NextResponse.json({
      id: assignment.id,
      title: assignment.title,
      description: assignment.description,
      type: assignment.type,
      rubric: JSON.parse(assignment.rubric),
      constraints: assignment.constraints,
      aiMode: assignment.aiMode,
      outputWeight: assignment.outputWeight,
      effortWeight: assignment.effortWeight,
      dueDate: assignment.dueDate?.toISOString() ?? null,
      tester: { id: assignment.tester.id, name: assignment.tester.name, role: assignment.tester.role },
      sessionCount: assignment._count.sessions,
      createdAt: assignment.createdAt.toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch assignment" }, { status: 500 });
  }
}
