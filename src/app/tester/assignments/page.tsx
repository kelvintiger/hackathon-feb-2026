"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { AssignmentSummary } from "@/types";

const TYPE_COLORS = {
  WRITING: "bg-blue-100 text-blue-700",
  CODING: "bg-green-100 text-green-700",
  DOC: "bg-purple-100 text-purple-700",
};

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/assignments")
      .then((r) => r.json())
      .then(setAssignments)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Assignments</h1>
          <p className="text-slate-500 text-sm mt-1">{assignments.length} assignment{assignments.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/tester/assignments/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + New Assignment
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="h-24 bg-white rounded-xl animate-pulse" />)}
        </div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-medium">No assignments yet</p>
          <p className="text-sm mt-1">Create your first assignment to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between hover:border-blue-300 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded ${TYPE_COLORS[a.type]}`}>{a.type}</span>
                  <span className="text-xs text-slate-400">{a.aiMode} mode</span>
                </div>
                <h3 className="font-semibold text-slate-900">{a.title}</h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  {a.sessionCount} submission{a.sessionCount !== 1 ? "s" : ""} · Output {a.outputWeight}% / Effort {a.effortWeight}%
                </p>
              </div>
              <Link
                href={`/tester/review?assignmentId=${a.id}`}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View submissions →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
