"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AssignmentDetail } from "@/types";

const TYPE_ICONS = { WRITING: "✍️", CODING: "💻", DOC: "📄" };

export default function LearnerAssignmentsPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<(AssignmentDetail & { outputWeight: number; effortWeight: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/assignments")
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
                    <span className="text-xs text-slate-400">{a.aiMode} mode</span>
                  </div>
                  <h3 className="font-semibold text-slate-900">{a.title}</h3>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{a.description}</p>
                  <div className="mt-2 flex gap-4 text-xs text-slate-400">
                    <span>Output: {a.outputWeight}%</span>
                    <span>Effort: {a.effortWeight}%</span>
                  </div>
                </div>
                <button
                  onClick={() => startAssignment(a.id)}
                  disabled={starting === a.id}
                  className="ml-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-shrink-0"
                >
                  {starting === a.id ? "Starting..." : "Start →"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
