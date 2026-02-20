"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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
  submittedAt: string | null;
  outputScore: { total: number; dimensions: Dimension[] } | null;
  effortScore: { total: number; dimensions: Dimension[] } | null;
  feedback: {
    strengths: string[];
    improvements: string[];
    drillRecommendation: string | null;
  } | null;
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

  if (loading) return <div className="p-6 text-slate-400 animate-pulse">Loading submissions...</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Submissions</h1>
          <p className="text-slate-500 text-sm mt-1">{submissions.length} reviewed submission{submissions.length !== 1 ? "s" : ""}</p>
        </div>
        <Link href="/learner/dashboard" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          View Dashboard &rarr;
        </Link>
      </div>

      {submissions.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-4xl mb-3">📝</p>
          <p className="font-medium text-slate-600">No reviewed submissions yet</p>
          <p className="text-sm mt-1">Submissions will appear here after a tester reviews your work.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub.sessionId} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-slate-900">{sub.assignmentTitle}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sub.assignmentType === "CODING" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                      {sub.assignmentType}
                    </span>
                    {sub.submittedAt && (
                      <span className="text-xs text-slate-400">
                        Submitted {new Date(sub.submittedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 text-center">
                  {sub.outputScore && (
                    <div>
                      <div className="text-lg font-bold text-slate-900">{Math.round(sub.outputScore.total)}</div>
                      <div className="text-xs text-slate-500">Output</div>
                    </div>
                  )}
                  {sub.effortScore && (
                    <div>
                      <div className="text-lg font-bold text-slate-900">{Math.round(sub.effortScore.total)}</div>
                      <div className="text-xs text-slate-500">Effort</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Dimension breakdown */}
              {sub.outputScore && (
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Rubric Scores</p>
                  <div className="grid grid-cols-2 gap-2">
                    {sub.outputScore.dimensions.map((d) => (
                      <div key={d.dimension} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
                        <span className="text-xs text-slate-700">{d.dimension}</span>
                        <span className="text-xs font-semibold text-slate-900">
                          {d.finalScore ?? d.score}/{d.maxScore ?? 5}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Feedback */}
              {sub.feedback && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-green-700 mb-1">Strengths</p>
                    <ul className="text-xs text-slate-600 space-y-1">
                      {sub.feedback.strengths.map((s, i) => (
                        <li key={i} className="flex gap-1.5"><span className="text-green-500 shrink-0">+</span>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-amber-700 mb-1">Areas to Improve</p>
                    <ul className="text-xs text-slate-600 space-y-1">
                      {sub.feedback.improvements.map((s, i) => (
                        <li key={i} className="flex gap-1.5"><span className="text-amber-500 shrink-0">→</span>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {sub.feedback?.drillRecommendation && (
                <div className="bg-blue-50 rounded-lg px-4 py-3 flex items-start gap-2">
                  <span className="text-blue-500 text-sm shrink-0">💡</span>
                  <div>
                    <p className="text-xs font-semibold text-blue-800">Recommended Drill</p>
                    <p className="text-xs text-blue-700 mt-0.5">{sub.feedback.drillRecommendation}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
