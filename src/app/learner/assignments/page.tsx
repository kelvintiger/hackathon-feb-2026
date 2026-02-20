"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Code, FileIcon, Zap, BrainCircuit, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AssignmentDetail } from "@/types";

const TYPE_ICONS = {
  WRITING: <FileText className="h-4 w-4" />,
  CODING: <Code className="h-4 w-4" />,
  DOC: <FileIcon className="h-4 w-4" />,
};

const TYPE_COLORS: Record<string, string> = {
  WRITING: "bg-blue-100 text-blue-700 border-blue-200",
  CODING: "bg-purple-100 text-purple-700 border-purple-200",
  DOC: "bg-slate-100 text-slate-700 border-slate-200",
};

const AI_MODE_ICONS: Record<string, React.ReactNode> = {
  COACH: <BrainCircuit className="h-3 w-3" />,
  ASSIST: <Zap className="h-3 w-3" />,
  OPEN: <MessageSquare className="h-3 w-3" />,
};

function AssignmentSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-3">
            <div className="flex gap-2">
              <div className="h-5 w-16 bg-slate-200 rounded-full" />
              <div className="h-5 w-20 bg-slate-200 rounded-full" />
            </div>
            <div className="h-5 w-2/3 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
            <div className="h-4 w-1/2 bg-slate-100 rounded" />
          </div>
          <div className="ml-4 h-9 w-20 bg-slate-200 rounded-md flex-shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function LearnerAssignmentsPage() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<AssignmentDetail[]>([]);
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
        <p className="text-slate-500 text-sm mt-1">Select an assignment to start working</p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <>
            <AssignmentSkeleton />
            <AssignmentSkeleton />
          </>
        ) : assignments.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <FileText className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="font-medium text-slate-600">No assignments yet</p>
              <p className="text-sm text-slate-400 mt-1">Check back later for new assignments.</p>
            </CardContent>
          </Card>
        ) : (
          assignments.map((a) => (
            <Card key={a.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Badge className={TYPE_COLORS[a.type]}>
                        <span className="flex items-center gap-1">
                          {TYPE_ICONS[a.type]}
                          {a.type}
                        </span>
                      </Badge>
                      <Badge variant="outline" className="text-slate-600 flex items-center gap-1">
                        {AI_MODE_ICONS[a.aiMode]}
                        {a.aiMode} mode
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-slate-900 text-base">{a.title}</h3>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">{a.description}</p>
                    <div className="mt-3 flex gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <span className="font-medium text-slate-600">{a.outputWeight}%</span> output
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="flex items-center gap-1">
                        <span className="font-medium text-slate-600">{a.effortWeight}%</span> effort
                      </span>
                    </div>
                  </div>
                  <Button
                    onClick={() => startAssignment(a.id)}
                    disabled={starting === a.id}
                    className="flex-shrink-0 bg-blue-600 hover:bg-blue-700"
                  >
                    {starting === a.id ? "Starting..." : "Start →"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
