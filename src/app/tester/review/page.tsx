"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { ReviewQueueItem } from "@/types";
import { formatDate } from "@/lib/utils";
import { Suspense } from "react";

const STATUS_STYLES = {
  SUBMITTED: "bg-amber-100 text-amber-700",
  IN_REVIEW: "bg-blue-100 text-blue-700",
  REVIEWED: "bg-green-100 text-green-700",
  ACTIVE: "bg-slate-100 text-slate-600",
};

function ReviewQueueContent() {
  const searchParams = useSearchParams();
  const assignmentId = searchParams.get("assignmentId");
  const [items, setItems] = useState<ReviewQueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = assignmentId ? `/api/tester/queue?assignmentId=${assignmentId}` : "/api/tester/queue";
    fetch(url)
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  }, [assignmentId]);

  const pending = items.filter((i) => i.status !== "REVIEWED");

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Review Queue</h1>
          <p className="text-slate-500 text-sm mt-1">
            {pending.length} pending · {items.length} total
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-medium">No submissions yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider">
                <th className="text-left px-5 py-3 font-medium">Learner</th>
                <th className="text-left px-5 py-3 font-medium">Assignment</th>
                <th className="text-right px-5 py-3 font-medium">Output</th>
                <th className="text-right px-5 py-3 font-medium">Effort</th>
                <th className="text-right px-5 py-3 font-medium">Confidence</th>
                <th className="text-center px-5 py-3 font-medium">Status</th>
                <th className="text-left px-5 py-3 font-medium">Submitted</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.sessionId} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 font-medium text-slate-900">{item.learner.name}</td>
                  <td className="px-5 py-4 text-slate-600 max-w-[200px] truncate">{item.assignment.title}</td>
                  <td className="px-5 py-4 text-right font-mono text-slate-700">
                    {item.suggestedOutputScore !== null ? `${item.suggestedOutputScore}` : "—"}
                  </td>
                  <td className="px-5 py-4 text-right font-mono text-slate-700">
                    {item.suggestedEffortScore !== null ? `${item.suggestedEffortScore}` : "—"}
                  </td>
                  <td className="px-5 py-4 text-right">
                    {item.confidence !== null ? (
                      <span className={`font-medium ${item.confidence > 0.8 ? "text-green-600" : item.confidence > 0.6 ? "text-amber-600" : "text-red-600"}`}>
                        {Math.round(item.confidence * 100)}%
                      </span>
                    ) : "—"}
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_STYLES[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500 text-xs">{formatDate(item.submittedAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/tester/review/${item.sessionId}`}
                      className="text-blue-600 hover:text-blue-700 font-medium text-xs"
                    >
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ReviewQueuePage() {
  return (
    <Suspense fallback={<div className="p-6 animate-pulse"><div className="h-8 w-48 bg-slate-100 rounded mb-6" /><div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 bg-white rounded-xl" />)}</div></div>}>
      <ReviewQueueContent />
    </Suspense>
  );
}
