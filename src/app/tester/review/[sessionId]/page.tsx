"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReviewData, HumanScoreDimension } from "@/types";
import { formatDate } from "@/lib/utils";
import { ReceiptsView } from "@/components/scoring/ReceiptsView";
import { ManualScoringPanel } from "@/components/scoring/ManualScoringPanel";
import { FeedbackForm } from "@/components/scoring/FeedbackForm";

function toHumanDim(dim: { dimension: string; score: number }, score = dim.score): HumanScoreDimension {
  return { dimension: dim.dimension, suggestedScore: score, finalScore: score, reason: "" };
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
  const outputTotal = outputScores.reduce((s, d) => s + d.finalScore, 0);
  const effortTotal = effortScores.reduce((s, d) => s + d.finalScore, 0);
  const weighted = Math.round(((outputTotal / outputMax) * outW + (effortTotal / effortMax) * effW) * 10) / 10;

  async function handleConfirm() {
    setSaving(true);
    const userId = localStorage.getItem("userId") ?? "tester-1";
    const h = { "Content-Type": "application/json", "x-user-id": userId };
    const sid = params.sessionId;
    await Promise.all([
      fetch("/api/scoring/human", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, type: "OUTPUT", dimensions: outputScores, totalScore: outputTotal, overrideReason: outputOverride }) }),
      fetch("/api/scoring/human", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, type: "EFFORT", dimensions: effortScores, totalScore: effortTotal }) }),
      fetch("/api/feedback", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, strengths: strengths.filter(Boolean), improvements: improvements.filter(Boolean), drillRecommendation: drillRec }) }),
    ]);
    await fetch(`/api/tester/review/${sid}/complete`, { method: "POST", headers: h });
    setSaving(false);
    router.push("/tester/review");
  }

  if (loading) return <div className="p-6 text-slate-400 animate-pulse">Loading review data...</div>;
  if (!data) return <div className="p-6 text-red-500">Failed to load review data</div>;

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left: Final artifact */}
      <div className="flex-1 overflow-auto p-6 border-r border-slate-200">
        <div className="max-w-prose">
          <div className="mb-4">
            <h2 className="font-bold text-slate-900">{data.learner.name}</h2>
            <p className="text-sm text-slate-500">{data.assignment.title}</p>
            {data.session.submittedAt && <p className="text-xs text-slate-400 mt-1">Submitted {formatDate(data.session.submittedAt)}</p>}
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed bg-slate-50 rounded-lg p-4 border border-slate-100">
            {data.finalDraft?.content ?? "No content"}
          </pre>
          {data.session.reflection && (
            <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-4">
              <p className="text-xs font-medium text-blue-700 uppercase tracking-wider mb-1">Reflection</p>
              <p className="text-sm text-blue-800 italic">&ldquo;{data.session.reflection}&rdquo;</p>
            </div>
          )}
        </div>
      </div>

      {/* Center: Receipts */}
      <div className="w-72 overflow-auto border-r border-slate-200 bg-slate-50 p-4">
        <h3 className="font-semibold text-slate-700 text-xs uppercase tracking-wider mb-3">Evidence & Receipts</h3>
        <ReceiptsView receipts={data.receipts} aiInteractions={data.aiInteractions} />
      </div>

      {/* Right: Scoring + Feedback */}
      <div className="w-80 overflow-auto p-4 space-y-4">
        <h3 className="font-semibold text-slate-700 text-xs uppercase tracking-wider">Scoring</h3>
        <ManualScoringPanel
          outputScores={outputScores} effortScores={effortScores}
          onOutputScoreChange={setOutputScores} onEffortScoreChange={setEffortScores}
          outputOverride={outputOverride} onOutputOverrideChange={setOutputOverride}
          outputMax={outputMax} effortMax={effortMax}
          outputWeight={outW} effortWeight={effW}
          weighted={weighted} onConfirm={handleConfirm}
          saving={saving} alreadyReviewed={data.session.status === "REVIEWED"}
        />
        <FeedbackForm
          strengths={strengths} improvements={improvements} drillRec={drillRec}
          onStrengthsChange={setStrengths} onImprovementsChange={setImprovements}
          onDrillRecChange={setDrillRec}
        />
      </div>
    </div>
  );
}
