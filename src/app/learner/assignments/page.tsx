"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AssignmentDetail } from "@/types";

const TYPE_ICONS = { WRITING: "✍️", CODING: "💻", DOC: "📄" };

const STATUS_BADGES: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: "In Progress", className: "bg-blue-100 text-blue-700" },
  SUBMITTED: { label: "Submitted", className: "bg-green-100 text-green-700" },
  IN_REVIEW: { label: "In Review", className: "bg-amber-100 text-amber-700" },
  REVIEWED: { label: "Reviewed", className: "bg-purple-100 text-purple-700" },
};

type AssignmentWithSession = AssignmentDetail & {
  outputWeight: number;
  effortWeight: number;
  dueDate: string | null;
  userSession?: { id: string; status: string } | null;
};

export default function LearnerAssignmentsPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<AssignmentWithSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [reopening, setReopening] = useState<string | null>(null);

  useEffect(() => {
    const userId = localStorage.getItem("userId") ?? "learner-1";
    fetch("/api/assignments", { headers: { "x-user-id": userId } })
      .then((r) => r.json())
      .then(setAssignments)
      .finally(() => setLoading(false));
  }, []);

  async function startAssignment(assignmentId: string) {
    setStarting(assignmentId);
    const userId = localStorage.getItem("userId") ?? "learner-1";
    const res = await fetch("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-id": userId },
      body: JSON.stringify({ assignmentId }),
    });
    const session = await res.json();
    router.push(`/learner/workspace/${session.id}`);
  }

  async function reopenSession(sessionId: string) {
    setReopening(sessionId);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/reopen`, { method: "POST" });
      if (res.ok) {
        router.push(`/learner/workspace/${sessionId}`);
      }
    } finally {
      setReopening(null);
    }
  }

  function canReopen(a: AssignmentWithSession): boolean {
    if (!a.userSession || a.userSession.status !== "SUBMITTED") return false;
    if (!a.dueDate) return true;
    return new Date() < new Date(a.dueDate);
  }

  function isPastDue(a: AssignmentWithSession): boolean {
    return !!a.dueDate && new Date() > new Date(a.dueDate);
  }

  function formatDueDate(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function renderAction(a: AssignmentWithSession) {
    const session = a.userSession;

    if (!session) {
      return (
        <button
          onClick={() => startAssignment(a.id)}
          disabled={starting === a.id}
          className="ml-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-shrink-0"
        >
          {starting === a.id ? "Starting..." : "Start →"}
        </button>
      );
    }

    if (session.status === "ACTIVE") {
      return (
        <button
          onClick={() => router.push(`/learner/workspace/${session.id}`)}
          className="ml-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-shrink-0"
        >
          Continue →
        </button>
      );
    }

    if (session.status === "SUBMITTED" && canReopen(a)) {
      return (
        <button
          onClick={() => reopenSession(session.id)}
          disabled={reopening === session.id}
          className="ml-4 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-shrink-0"
        >
          {reopening === session.id ? "Reopening..." : "Revise →"}
        </button>
      );
    }

    return null;
  }

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Available Assignments</h1>
        <p className="text-slate-500 text-sm mt-1">Click an assignment to start working</p>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-28 bg-white rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{TYPE_ICONS[a.type]}</span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">{a.type}</span>
                    {a.userSession && (
                      <span className={`text-xs px-2 py-0.5 rounded font-medium ${STATUS_BADGES[a.userSession.status]?.className ?? "bg-slate-100 text-slate-600"}`}>
                        {STATUS_BADGES[a.userSession.status]?.label ?? a.userSession.status}
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-slate-900">{a.title}</h3>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{a.description}</p>
                  <div className="mt-2 flex gap-4 text-xs text-slate-400">
                    <span>Output: {a.outputWeight}%</span>
                    <span>Effort: {a.effortWeight}%</span>
                    {a.dueDate && (
                      <span className={isPastDue(a) ? "text-red-500 font-medium" : ""}>
                        Due: {formatDueDate(a.dueDate)}
                      </span>
                    )}
                  </div>
                </div>
                {renderAction(a)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
