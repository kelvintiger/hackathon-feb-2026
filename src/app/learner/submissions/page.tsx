"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle, Clock, Eye, Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface Dimension {
  dimension: string;
  score?: number;
  finalScore?: number;
  maxScore?: number;
}

interface Submission {
  sessionId: string;
  assignmentTitle: string;
  assignmentType: string;
  status?: string;
  submittedAt: string | null;
  outputScore: { total: number; dimensions: Dimension[] } | null;
  effortScore: { total: number; dimensions: Dimension[] } | null;
  feedback: {
    strengths: string[];
    improvements: string[];
    drillRecommendation: string | null;
  } | null;
}

const STATUS_CONFIG: Record<string, { label: string; className: string; icon: React.ReactNode }> = {
  SUBMITTED: {
    label: "Submitted",
    className: "bg-yellow-100 text-yellow-700 border-yellow-200",
    icon: <Clock className="h-3 w-3" />,
  },
  IN_REVIEW: {
    label: "In Review",
    className: "bg-blue-100 text-blue-700 border-blue-200",
    icon: <Eye className="h-3 w-3" />,
  },
  REVIEWED: {
    label: "Reviewed",
    className: "bg-green-100 text-green-700 border-green-200",
    icon: <CheckCircle className="h-3 w-3" />,
  },
};

function SubmissionSkeleton() {
  return (
    <Card className="animate-pulse">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <div className="h-5 w-2/3 bg-slate-200 rounded" />
            <div className="flex gap-2">
              <div className="h-5 w-16 bg-slate-200 rounded-full" />
              <div className="h-5 w-24 bg-slate-200 rounded-full" />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="h-12 w-12 bg-slate-200 rounded" />
            <div className="h-12 w-12 bg-slate-200 rounded" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem("userId") ?? "learner-1";
    fetch("/api/learner/submissions", { headers: { "x-user-id": userId } })
      .then((r) => r.json())
      .then((data) => setSubmissions(data.submissions ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Submissions</h1>
          <p className="text-slate-500 text-sm mt-1">
            {loading ? "Loading..." : `${submissions.length} submission${submissions.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        {/* <Button variant="outline" asChild>
          <Link href="/learner/dashboard">View Dashboard →</Link>
        </Button> */}
      </div>

      <div className="space-y-4">
        {loading ? (
          <>
            <SubmissionSkeleton />
            <SubmissionSkeleton />
          </>
        ) : submissions.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <CheckCircle className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="font-medium text-slate-600">No submissions yet</p>
              <p className="text-sm text-slate-400 mt-1">
                Submissions appear here after you submit an assignment.
              </p>
            </CardContent>
          </Card>
        ) : (
          submissions.map((sub) => {
            const statusCfg = STATUS_CONFIG[sub.status ?? "SUBMITTED"] ?? STATUS_CONFIG.SUBMITTED;
            return (
              <Card key={sub.sessionId} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-5 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h2 className="font-semibold text-slate-900">{sub.assignmentTitle}</h2>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <Badge
                          className={
                            sub.assignmentType === "CODING"
                              ? "bg-purple-100 text-purple-700 border-purple-200"
                              : "bg-blue-100 text-blue-700 border-blue-200"
                          }
                        >
                          {sub.assignmentType}
                        </Badge>
                        <Badge className={statusCfg.className}>
                          <span className="flex items-center gap-1">
                            {statusCfg.icon}
                            {statusCfg.label}
                          </span>
                        </Badge>
                        {sub.submittedAt && (
                          <span className="text-xs text-slate-400">
                            {new Date(sub.submittedAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Scores */}
                    {(sub.outputScore || sub.effortScore) && (
                      <div className="flex gap-4 text-center flex-shrink-0">
                        {sub.outputScore && (
                          <div>
                            <div className="text-xl font-bold text-slate-900">
                              {Math.round(sub.outputScore.total)}
                            </div>
                            <div className="text-sm text-slate-600 font-medium">Output</div>
                          </div>
                        )}
                        {sub.effortScore && (
                          <div>
                            <div className="text-xl font-bold text-slate-900">
                              {Math.round(sub.effortScore.total)}
                            </div>
                            <div className="text-sm text-slate-600 font-medium">Effort</div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Dimension breakdown */}
                  {sub.outputScore && sub.outputScore.dimensions.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">
                        Rubric Scores
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {sub.outputScore.dimensions.map((d) => (
                          <div
                            key={d.dimension}
                            className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2"
                          >
                            <span className="text-sm text-slate-700 truncate mr-2">{d.dimension}</span>
                            <span className="text-sm font-bold text-slate-900 flex-shrink-0">
                              {d.finalScore ?? d.score}/{d.maxScore ?? 5}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Feedback */}
                  {sub.feedback && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-semibold text-green-700 mb-1.5">Strengths</p>
                        <ul className="text-sm text-slate-600 space-y-1">
                          {sub.feedback.strengths.map((s, i) => (
                            <li key={i} className="flex gap-1.5">
                              <span className="text-green-500 shrink-0">+</span>
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-amber-700 mb-1.5">Areas to Improve</p>
                        <ul className="text-sm text-slate-600 space-y-1">
                          {sub.feedback.improvements.map((s, i) => (
                            <li key={i} className="flex gap-1.5">
                              <span className="text-amber-500 shrink-0">→</span>
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* {sub.feedback?.drillRecommendation && (
                    <div className="bg-blue-50 rounded-lg px-4 py-3 flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-blue-800">Recommended Drill</p>
                        <p className="text-xs text-blue-700 mt-0.5">{sub.feedback.drillRecommendation}</p>
                      </div>
                    </div>
                  )} */}

                  {/* Pending message */}
                  {!sub.outputScore && (
                    <p className="text-sm text-slate-400 italic">
                      Awaiting tester review — scores will appear here once reviewed.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
