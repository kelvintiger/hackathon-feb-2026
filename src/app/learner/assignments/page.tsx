"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Code, FileIcon, Zap, BrainCircuit, MessageSquare, ListChecks } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AssignmentDetail } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AssignmentReference } from "@/components/shared/AssignmentReference";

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
  const [assignmentDetailCache, setAssignmentDetailCache] = useState<Record<string, AssignmentDetail>>({});
  const [previewAssignmentId, setPreviewAssignmentId] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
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

  async function openPreview(assignmentId: string) {
    setPreviewAssignmentId(assignmentId);
    if (assignmentDetailCache[assignmentId]) return;
    setPreviewLoading(true);
    try {
      const res = await fetch(`/api/assignments/${assignmentId}`);
      if (!res.ok) return;
      const detail = await res.json();
      setAssignmentDetailCache((prev) => ({ ...prev, [assignmentId]: detail }));
    } finally {
      setPreviewLoading(false);
    }
  }

  const previewDetail = previewAssignmentId ? assignmentDetailCache[previewAssignmentId] : null;

  return (
    <div className="p-6 w-full max-w-6xl mx-auto">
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
            <Card key={a.id} className="hover:shadow-md hover:border-blue-200 transition-all">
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
                      {a.userSession && STATUS_BADGES[a.userSession.status] && (
                        <Badge className={STATUS_BADGES[a.userSession.status].className}>
                          {STATUS_BADGES[a.userSession.status].label}
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900 text-base">{a.title}</h3>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">{a.description}</p>
                    <div className="mt-3 flex gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <span className="font-semibold text-slate-700">{a.outputWeight}%</span> output
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="flex items-center gap-1">
                        <span className="font-semibold text-slate-700">{a.effortWeight}%</span> effort
                      </span>
                      {a.dueDate && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className={isPastDue(a) ? "text-red-500" : ""}>
                            Due {formatDueDate(a.dueDate)}
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => openPreview(a.id)}
                      className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1"
                    >
                      <ListChecks className="h-3.5 w-3.5" />
                      View prompt & rubric
                    </button>
                  </div>
                  {renderAction(a)}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      <Dialog open={previewAssignmentId !== null} onOpenChange={(open) => !open && setPreviewAssignmentId(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Assignment Preview</DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto pr-1">
            {previewLoading && !previewDetail ? (
              <p className="text-sm text-slate-500">Loading assignment details...</p>
            ) : previewDetail ? (
              <AssignmentReference
                title={previewDetail.title}
                description={previewDetail.description}
                constraints={previewDetail.constraints}
                rubric={previewDetail.rubric}
                outputWeight={previewDetail.outputWeight}
                effortWeight={previewDetail.effortWeight}
              />
            ) : (
              <p className="text-sm text-red-600">Could not load assignment details.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
