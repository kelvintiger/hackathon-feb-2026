"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import type { AssignmentSummary } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const TYPE_BADGE: Record<string, string> = {
  WRITING: "bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100",
  CODING: "bg-green-100 text-green-700 border-green-200 hover:bg-green-100",
  DOC: "bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-100",
};

function AssignmentSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <Card key={i} className="animate-pulse">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <div className="flex gap-2">
                  <div className="h-5 w-16 bg-slate-100 rounded-full" />
                  <div className="h-5 w-20 bg-slate-100 rounded-full" />
                </div>
                <div className="h-4 w-64 bg-slate-100 rounded" />
                <div className="h-3 w-48 bg-slate-100 rounded" />
              </div>
              <div className="h-4 w-24 bg-slate-100 rounded" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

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
    <div className="p-6 w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Assignments</h1>
          <p className="text-slate-500 text-sm mt-1">
            {loading ? "Loading..." : `${assignments.length} assignment${assignments.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button asChild>
          <Link href="/tester/assignments/new">+ New Assignment</Link>
        </Button>
      </div>

      {loading ? (
        <AssignmentSkeleton />
      ) : assignments.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <ClipboardList className="h-10 w-10 mx-auto mb-3 text-slate-300" />
          <p className="font-medium">No assignments yet</p>
          <p className="text-sm mt-1">Create your first assignment to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <Card key={a.id} className="hover:border-blue-300 hover:shadow-sm transition-all">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Badge className={TYPE_BADGE[a.type]}>{a.type}</Badge>
                      <span className="text-sm text-slate-500 font-medium">{a.aiMode} mode</span>
                    </div>
                    <h3 className="font-semibold text-slate-900">{a.title}</h3>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {a.sessionCount} submission{a.sessionCount !== 1 ? "s" : ""} · Output {a.outputWeight}% / Effort {a.effortWeight}%
                    </p>
                  </div>
                  <Button variant="link" asChild className="text-blue-600">
                    <Link href={`/tester/review?assignmentId=${a.id}`}>
                      View submissions →
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
