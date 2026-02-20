"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";
import type { ReviewData, HumanScoreDimension } from "@/types";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { ReceiptsView } from "@/components/scoring/ReceiptsView";
import { ManualScoringPanel } from "@/components/scoring/ManualScoringPanel";
import { FeedbackForm } from "@/components/scoring/FeedbackForm";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { CodeEditor } from "@/components/workspace/CodeEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

function toHumanDim(dim: { dimension: string; score: number }, score = dim.score): HumanScoreDimension {
  return { dimension: dim.dimension, suggestedScore: score, finalScore: score, reason: "" };
}

function inferCodeLanguage(code: string): string {
  const source = code.trim();
  if (!source) return "javascript";
  if (/^\s*def\s+\w+\(/m.test(source) || /^\s*import\s+\w+/m.test(source)) return "python";
  if (/^\s*public\s+class\s+\w+/m.test(source) || /^\s*class\s+\w+\s*\{/m.test(source)) return "java";
  if (/^\s*#include\s*<\w+>/m.test(source)) return "cpp";
  if (/^\s*fn\s+\w+\(/m.test(source) || /\blet\s+mut\b/m.test(source)) return "rust";
  if (/^\s*package\s+\w+/m.test(source) || /^\s*func\s+\w+\(/m.test(source)) return "go";
  if (/^\s*(const|let|var)\s+\w+/m.test(source) || /=>/.test(source)) return "javascript";
  return "javascript";
}

function GraderSkeleton() {
  return (
    <div className="h-full flex overflow-hidden animate-pulse">
      {/* Left: Artifact skeleton */}
      <div className="w-[48%] p-6 border-r border-slate-200 space-y-4">
        <div className="h-5 w-40 bg-slate-200 rounded" />
        <div className="h-4 w-60 bg-slate-100 rounded" />
        <div className="h-3 w-32 bg-slate-100 rounded" />
        <div className="mt-4 bg-slate-50 rounded-xl p-5 border border-slate-100 space-y-2">
          {[100, 92, 88, 95, 80, 75, 90, 85, 78, 96].map((w, i) => (
            <div key={i} className="h-3 bg-slate-200 rounded" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
      {/* Center: Receipts skeleton */}
      <div className="w-[24%] p-4 border-r border-slate-200 space-y-3">
        <div className="h-3 w-32 bg-slate-200 rounded mb-4" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-lg" />
        ))}
      </div>
      {/* Right: Scoring skeleton */}
      <div className="w-[28%] p-4 space-y-4">
        <div className="h-3 w-20 bg-slate-200 rounded" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 bg-slate-100 rounded-lg" />
        ))}
        <div className="h-10 bg-slate-200 rounded-lg mt-2" />
      </div>
    </div>
  );
}

export default function ReviewPage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const [data, setData] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [outputScores, setOutputScores] = useState<HumanScoreDimension[]>([]);
  const [effortScores, setEffortScores] = useState<HumanScoreDimension[]>([]);
  const [strengths, setStrengths] = useState(["", ""]);
  const [improvements, setImprovements] = useState(["", ""]);
  const [drillRec, setDrillRec] = useState("evidence");
  const [outputOverride, setOutputOverride] = useState("");
  const [saving, setSaving] = useState(false);
  const [blindMode, setBlindMode] = useState(true);

  useEffect(() => {
    fetch(`/api/tester/review/${params.sessionId}`)
      .then((r) => r.json())
      .then((d: ReviewData) => {
        setData(d);
        setOutputScores(d.humanScores.output?.dimensions ?? d.suggestedScores.output?.dimensions.map(toHumanDim) ?? []);
        setEffortScores(d.humanScores.effort?.dimensions ?? d.suggestedScores.effort?.dimensions.map(toHumanDim) ?? []);
        if (d.feedback) {
          setStrengths([d.feedback.strengths[0] ?? "", d.feedback.strengths[1] ?? ""]);
          setImprovements([d.feedback.improvements[0] ?? "", d.feedback.improvements[1] ?? ""]);
          setDrillRec(d.feedback.drillRecommendation ?? "evidence");
        }
      })
      .finally(() => setLoading(false));
  }, [params.sessionId]);

  const outputMax = data?.suggestedScores.output?.dimensions.reduce((s, d) => s + d.maxScore, 0) ?? 20;
  const effortMax = data?.suggestedScores.effort?.dimensions.reduce((s, d) => s + d.maxScore, 0) ?? 40;
  const outW = data?.assignment.outputWeight ?? 60;
  const effW = data?.assignment.effortWeight ?? 40;
  const finalCode = data?.finalDraft?.content ?? "";
  const codeLineCount = Math.max(1, finalCode.split(/\r?\n/).length);
  const codeEditorHeight = Math.max(200, codeLineCount * 22 + 24);
  const reviewCodeLanguage = inferCodeLanguage(finalCode);
  const outputTotal = outputScores.reduce((s, d) => s + d.finalScore, 0);
  const effortTotal = effortScores.reduce((s, d) => s + d.finalScore, 0);
  const weighted = Math.round(((outputTotal / outputMax) * outW + (effortTotal / effortMax) * effW) * 10) / 10;

  async function handleConfirm() {
    setSaving(true);
    try {
      const userId = localStorage.getItem("userId") ?? "tester-1";
      const h = { "Content-Type": "application/json", "x-user-id": userId };
      const sid = params.sessionId;
      const [outputRes, effortRes, feedbackRes] = await Promise.all([
        fetch("/api/scoring/human", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, type: "OUTPUT", dimensions: outputScores, totalScore: outputTotal, overrideReason: outputOverride }) }),
        fetch("/api/scoring/human", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, type: "EFFORT", dimensions: effortScores, totalScore: effortTotal }) }),
        fetch("/api/feedback", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, strengths: strengths.filter(Boolean), improvements: improvements.filter(Boolean), drillRecommendation: drillRec }) }),
      ]);

      if (!outputRes.ok || !effortRes.ok || !feedbackRes.ok) {
        throw new Error("Failed to save one or more review sections.");
      }

      const completionRes = await fetch(`/api/tester/review/${sid}/complete`, { method: "POST", headers: h });
      const completion = await completionRes.json().catch(() => null);
      if (!completionRes.ok) {
        throw new Error(completion?.error ?? "Failed to complete review.");
      }

      if (completion?.status === "IN_REVIEW") {
        alert("Review submitted. This case was flagged for second review.");
      }
      router.push("/tester/review");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to complete review.";
      alert(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <GraderSkeleton />;
  if (!data) return (
    <div className="p-6 text-center py-16">
      <p className="font-medium text-red-600">Failed to load review data</p>
      <p className="text-sm text-slate-400 mt-1">Please go back and try again.</p>
    </div>
  );

  if ((data.session.status as string) === "REVIEWED") {
    return (
      <div className="p-6 text-center py-16">
        <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
          <CheckCircle className="h-6 w-6 text-green-500" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Already reviewed</h2>
        <p className="text-slate-500 text-sm mt-1">This submission has already been graded.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left: Final artifact */}
      <ErrorBoundary>
        <div className="w-[48%] overflow-auto p-6 border-r border-slate-200">
          <div>
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-slate-900">
                {blindMode ? "Anonymous Learner" : data.learner.name}
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">{data.assignment.title}</p>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="outline" className={blindMode ? "text-amber-700 border-amber-300 bg-amber-50" : "text-emerald-700 border-emerald-300 bg-emerald-50"}>
                  {blindMode ? "Blind review active" : "Identity revealed"}
                </Badge>
                {blindMode && (
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setBlindMode(false)}>
                    Reveal identity
                  </Button>
                )}
              </div>
              {data.session.submittedAt && (
                <p className="text-xs text-slate-400 mt-1">
                  Submitted {formatRelativeTime(data.session.submittedAt)} &middot; {formatDate(data.session.submittedAt)}
                </p>
              )}
            </div>
            {data.assignment.type === "CODING" ? (
              <div className="pt-4 bg-white rounded-xl border border-slate-200 overflow-hidden">
                <CodeEditor
                  code={finalCode}
                  onChange={() => {}}
                  readOnly
                  language={reviewCodeLanguage}
                  height={`${codeEditorHeight}px`}
                  nonInteractive
                />
              </div>
            ) : (
              <pre className="w-full whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed bg-white rounded-xl p-5 border border-slate-200">
                {data.finalDraft?.content ?? "No content"}
              </pre>
            )}
            {blindMode && data.session.reflection && (
              <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-medium text-slate-600 uppercase tracking-wider mb-1">Reflection</p>
                <p className="text-sm text-slate-500">Hidden during blind review to reduce identity leakage.</p>
              </div>
            )}
            {!blindMode && data.session.reflection && (
              <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-xs font-medium text-blue-700 uppercase tracking-wider mb-1">Reflection</p>
                <p className="text-sm text-blue-800 italic">&ldquo;{data.session.reflection}&rdquo;</p>
              </div>
            )}
          </div>
        </div>
      </ErrorBoundary>

      {/* Center: Receipts */}
      <ErrorBoundary>
        <div className="w-[24%] overflow-auto border-r border-slate-200 bg-slate-50 p-4">
          <h3 className="font-semibold text-slate-700 text-xs uppercase tracking-wider mb-3">Evidence & Receipts</h3>
          <ReceiptsView receipts={data.receipts} aiInteractions={data.aiInteractions} />
        </div>
      </ErrorBoundary>

      {/* Right: Scoring + Feedback */}
      <ErrorBoundary>
        <div className="w-[28%] overflow-auto p-4 space-y-4">
          <h3 className="font-semibold text-slate-700 text-xs uppercase tracking-wider">Scoring</h3>
          <ManualScoringPanel
            outputScores={outputScores} effortScores={effortScores}
            onOutputScoreChange={setOutputScores} onEffortScoreChange={setEffortScores}
            outputOverride={outputOverride} onOutputOverrideChange={setOutputOverride}
            outputMax={outputMax} effortMax={effortMax}
            outputWeight={outW} effortWeight={effW}
            weighted={weighted} onConfirm={handleConfirm}
            saving={saving} alreadyReviewed={(data.session.status as string) === "REVIEWED"}
          />
          <FeedbackForm
            strengths={strengths} improvements={improvements} drillRec={drillRec}
            onStrengthsChange={setStrengths} onImprovementsChange={setImprovements}
            onDrillRecChange={setDrillRec}
          />
        </div>
      </ErrorBoundary>
    </div>
  );
}
