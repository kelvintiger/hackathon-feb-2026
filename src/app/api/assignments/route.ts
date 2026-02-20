import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const type = req.nextUrl.searchParams.get("type");
  const userId = req.headers.get("x-user-id");
  try {
    const assignments = await db.assignment.findMany({
      where: type ? { type: type as "WRITING" | "CODING" | "DOC" } : undefined,
      include: {
        tester: true,
        _count: { select: { sessions: true } },
        sessions: userId ? { where: { learnerId: userId }, select: { id: true, status: true } } : false,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      assignments.map((a) => {
        const userSession = userId && a.sessions?.length ? a.sessions[0] : null;
        return {
          id: a.id,
          title: a.title,
          type: a.type,
          description: a.description,
          aiMode: a.aiMode,
          outputWeight: a.outputWeight,
          effortWeight: a.effortWeight,
          dueDate: a.dueDate?.toISOString() ?? null,
          tester: { id: a.tester.id, name: a.tester.name, role: a.tester.role },
          sessionCount: a._count.sessions,
          createdAt: a.createdAt.toISOString(),
          userSession: userSession ? { id: userSession.id, status: userSession.status } : null,
        };
      })
    );
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch assignments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id header required" }, { status: 400 });

  try {
    const body = await req.json();
    const { title, description, type, rubric, constraints, aiMode, outputWeight, effortWeight, dueDate } = body;

    if (!title || !description || !type || !rubric) {
      return NextResponse.json({ error: "title, description, type, rubric are required" }, { status: 400 });
    }

    const assignment = await db.assignment.create({
      data: {
        title,
        description,
        type,
        rubric: JSON.stringify(rubric),
        constraints: constraints ?? null,
        aiMode: aiMode ?? "COACH",
        outputWeight: outputWeight ?? 60,
        effortWeight: effortWeight ?? 40,
        dueDate: dueDate ? new Date(dueDate) : null,
        testerId: userId,
      },
    });

    return NextResponse.json(
      { id: assignment.id, title: assignment.title, type: assignment.type, createdAt: assignment.createdAt.toISOString() },
      { status: 201 }
    );
  } catch (e) {
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}
