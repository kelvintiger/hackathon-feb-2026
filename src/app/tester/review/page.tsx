"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { ReviewQueueItem } from "@/types";
import { formatRelativeTime } from "@/lib/utils";
import { Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const STATUS_BADGE: Record<string, string> = {
  SUBMITTED: "bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100",
  IN_REVIEW: "bg-orange-100 text-orange-700 border-orange-200 hover:bg-orange-100",
  REVIEWED: "bg-green-100 text-green-700 border-green-200 hover:bg-green-100",
  ACTIVE: "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-100",
};

const STATUS_LABEL: Record<string, string> = {
  SUBMITTED: "Submitted",
  IN_REVIEW: "Needs 2nd Review",
  REVIEWED: "Reviewed",
  ACTIVE: "Active",
};

function getAnonymousLearnerLabel(sessionId: string, index: number): string {
  const suffix = sessionId.slice(-4).toUpperCase();
  return `Anonymous Learner ${index + 1} (${suffix})`;
}

function getLearnerDisplayName(item: ReviewQueueItem, index: number): string {
  if (item.status === "REVIEWED") return item.learner.name;
  return getAnonymousLearnerLabel(item.sessionId, index);
}

function QueueSkeleton() {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="animate-pulse">
          <div className="h-10 bg-slate-50 border-b border-slate-100 px-5 flex items-center gap-4">
            {[80, 160, 60, 60, 70, 80, 80, 40].map((w, i) => (
              <div key={i} className={`h-3 bg-slate-200 rounded`} style={{ width: w }} />
            ))}
          </div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 border-b border-slate-50 px-5 flex items-center gap-4">
              {[80, 160, 60, 60, 70, 80, 80, 40].map((w, j) => (
                <div key={j} className="h-3 bg-slate-100 rounded" style={{ width: w }} />
              ))}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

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
    <div className="p-6 w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Review Queue</h1>
          <p className="text-slate-500 text-sm mt-1">
            {loading ? "Loading..." : `${pending.length} pending · ${items.length} total`}
          </p>
          <p className="text-slate-400 text-xs mt-1">Blind queue mode: learner identities are hidden until reviewer reveal.</p>
        </div>
      </div>

      {loading ? (
        <QueueSkeleton />
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Inbox className="h-10 w-10 mx-auto mb-3 text-slate-300" />
          <p className="font-medium">No submissions yet</p>
        </div>
      ) : (
        <Card className="shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Learner</TableHead>
                  <TableHead>Assignment</TableHead>
                  <TableHead className="text-right">Output</TableHead>
                  <TableHead className="text-right">Effort</TableHead>
                  <TableHead className="text-right">Confidence</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={item.sessionId}>
                    <TableCell className="font-medium text-slate-900">{getLearnerDisplayName(item, index)}</TableCell>
                    <TableCell className="text-slate-600 max-w-[200px] truncate">{item.assignment.title}</TableCell>
                    <TableCell className="text-right font-mono text-slate-700">
                      {item.suggestedOutputScore !== null ? `${item.suggestedOutputScore}` : "—"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-slate-700">
                      {item.suggestedEffortScore !== null ? `${item.suggestedEffortScore}` : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.confidence !== null ? (
                        <span className={`font-medium text-sm ${item.confidence > 0.8 ? "text-green-600" : item.confidence > 0.6 ? "text-amber-600" : "text-red-600"}`}>
                          {Math.round(item.confidence * 100)}%
                        </span>
                      ) : "—"}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className={STATUS_BADGE[item.status]}>
                        {STATUS_LABEL[item.status] ?? item.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-500 text-xs" title={item.submittedAt ?? ""}>{formatRelativeTime(item.submittedAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="link" asChild className="text-blue-600 p-0 h-auto font-medium text-xs">
                        <Link href={`/tester/review/${item.sessionId}`}>Review →</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function ReviewQueuePage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 w-full max-w-6xl mx-auto">
          <div className="mb-6">
            <div className="h-7 w-36 bg-slate-100 rounded animate-pulse" />
            <div className="h-4 w-40 bg-slate-100 rounded mt-2 animate-pulse" />
          </div>
          <QueueSkeleton />
        </div>
      }
    >
      <ReviewQueueContent />
    </Suspense>
  );
}
