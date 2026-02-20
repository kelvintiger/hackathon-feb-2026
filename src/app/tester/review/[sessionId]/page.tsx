"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReviewData, HumanScoreDimension, AiConversationAnalysis } from "@/types";
import { formatDate, formatShortTime } from "@/lib/utils";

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
        // Init score editors from suggested scores
        if (d.suggestedScores.output) {
          setOutputScores(
            d.suggestedScores.output.dimensions.map((dim) => ({
              dimension: dim.dimension,
              suggestedScore: dim.score,
              finalScore: dim.score,
              reason: "",
            }))
          );
        }
        if (d.suggestedScores.effort) {
          setEffortScores(
            d.suggestedScores.effort.dimensions.map((dim) => ({
              dimension: dim.dimension,
              suggestedScore: dim.score,
              finalScore: dim.score,
              reason: "",
            }))
          );
        }
        // Pre-fill if already reviewed
        if (d.humanScores.output) setOutputScores(d.humanScores.output.dimensions);
        if (d.humanScores.effort) setEffortScores(d.humanScores.effort.dimensions);
        if (d.feedback) {
          setStrengths([d.feedback.strengths[0] ?? "", d.feedback.strengths[1] ?? ""]);
          setImprovements([d.feedback.improvements[0] ?? "", d.feedback.improvements[1] ?? ""]);
          setDrillRec(d.feedback.drillRecommendation ?? "evidence");
        }
      })
      .finally(() => setLoading(false));
  }, [params.sessionId]);

  const outputTotal = outputScores.reduce((s, d) => s + d.finalScore, 0);
  const effortTotal = effortScores.reduce((s, d) => s + d.finalScore, 0);
  const outputMax = data?.suggestedScores.output?.dimensions.reduce((s, d) => s + d.maxScore, 0) ?? 20;
  const effortMax = data?.suggestedScores.effort?.dimensions.reduce((s, d) => s + d.maxScore, 0) ?? 40;
  const outW = data?.assignment.outputWeight ?? 60;
  const effW = data?.assignment.effortWeight ?? 40;
  const weighted = Math.round(((outputTotal / outputMax) * outW + (effortTotal / effortMax) * effW) * 10) / 10;

  async function handleConfirm() {
    setSaving(true);
    const userId = localStorage.getItem("userId") ?? "tester-1";
    const headers = { "Content-Type": "application/json", "x-user-id": userId };
    const sessionId = params.sessionId;

    await Promise.all([
      fetch("/api/scoring/human", { method: "POST", headers, body: JSON.stringify({ sessionId, type: "OUTPUT", dimensions: outputScores, totalScore: outputTotal, overrideReason: outputOverride }) }),
      fetch("/api/scoring/human", { method: "POST", headers, body: JSON.stringify({ sessionId, type: "EFFORT", dimensions: effortScores, totalScore: effortTotal }) }),
      fetch("/api/feedback", { method: "POST", headers, body: JSON.stringify({ sessionId, strengths: strengths.filter(Boolean), improvements: improvements.filter(Boolean), drillRecommendation: drillRec }) }),
    ]);
    await fetch(`/api/tester/review/${sessionId}/complete`, { method: "POST", headers });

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
            {data.session.submittedAt && (
              <p className="text-xs text-slate-400 mt-1">Submitted {formatDate(data.session.submittedAt)}</p>
            )}
          </div>
          <div className="prose prose-sm max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed bg-slate-50 rounded-lg p-4 border border-slate-100">
              {data.finalDraft?.content ?? "No content"}
            </pre>
          </div>
          {data.session.reflection && (
            <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-4">
              <p className="text-xs font-medium text-blue-700 uppercase tracking-wider mb-1">Reflection</p>
              <p className="text-sm text-blue-800 italic">&ldquo;{data.session.reflection}&rdquo;</p>
            </div>
          )}
        </div>
      </div>

      {/* Center: Receipts */}
      <div className="w-72 overflow-auto border-r border-slate-200 bg-slate-50 p-4 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">Evidence & Receipts</h3>

        {/* Rubric Delta */}
        {data.receipts?.rubricDeltas && (
          <div className="bg-white rounded-lg border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wider">Rubric Improvement</p>
            <div className="space-y-2">
              {data.receipts.rubricDeltas.map((d) => (
                <div key={d.dimension}>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span className="truncate max-w-[120px]">{d.dimension}</span>
                    <span className={d.delta > 0 ? "text-green-600 font-medium" : "text-slate-400"}>
                      {d.draft0Score} → {d.finalScore} {d.delta > 0 ? `(+${d.delta})` : ""}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-400 rounded-full" style={{ width: `${(d.finalScore / 5) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Prompt Trace */}
        <div className="bg-white rounded-lg border border-slate-200 p-3">
          <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wider">Prompt Trace</p>
          <div className="space-y-2">
            {data.aiInteractions.map((ai) => (
              <div key={ai.id} className="flex items-start gap-2">
                <span className="text-xs text-slate-400 flex-shrink-0 mt-0.5">{formatShortTime(ai.createdAt)}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">{ai.promptType ?? "custom"}</span>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{ai.prompt}</p>
                  {ai.scores && (
                    <div className="mt-1">
                      <div className="flex gap-1.5 items-center">
                        {[
                          { label: "E", score: ai.scores.engagementScore, color: "bg-blue-400" },
                          { label: "C", score: ai.scores.criticalThinkingScore, color: "bg-amber-400" },
                          { label: "D", score: ai.scores.domainKnowledgeScore, color: "bg-purple-400" },
                          { label: "R", score: ai.scores.revisionIntegrationScore, color: "bg-green-400" },
                        ].map(({ label, score, color }) => (
                          <div key={label} className="flex items-center gap-0.5" title={`${label === "E" ? "Engagement" : label === "C" ? "Critical Thinking" : label === "D" ? "Domain Knowledge" : "Revision Integration"}: ${score}/10`}>
                            <span className="text-[9px] text-slate-400">{label}</span>
                            <div className="w-8 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-full ${color} rounded-full`} style={{ width: `${(score ?? 0) * 10}%` }} />
                            </div>
                            <span className="text-[9px] text-slate-400">{score}</span>
                          </div>
                        ))}
                      </div>
                      {ai.scores.knowledgeFacts.length > 0 && (
                        <div className="flex flex-wrap gap-0.5 mt-1">
                          {ai.scores.knowledgeFacts.map((fact, i) => (
                            <span key={i} className="text-[9px] bg-purple-50 text-purple-600 px-1 py-0.5 rounded">
                              {fact}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {data.receipts?.promptTraceSummary && (
            <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
              {data.receipts.promptTraceSummary.learningOriented}/{data.receipts.promptTraceSummary.totalPrompts} learning-oriented
            </div>
          )}
        </div>

        {/* Conversation Analysis */}
        {data.receipts?.conversationAnalysis && (() => {
          const ca = data.receipts.conversationAnalysis;
          const dims = [
            { label: "Engagement Quality", data: ca.engagementQuality },
            { label: "Critical Thinking", data: ca.criticalThinking },
            { label: "Domain Knowledge", data: ca.domainKnowledge },
            { label: "Revision Integration", data: ca.revisionIntegration },
          ] as const;
          return (
            <div className="bg-white rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wider">Conversation Analysis</p>
              <p className="text-xs text-slate-500 italic mb-3">{ca.overallNarrative}</p>
              <div className="space-y-3">
                {dims.map(({ label, data: d }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs text-slate-600 mb-1">
                      <span>{label}</span>
                      <span className="font-medium">{d.score}/10</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-1">
                      <div className="h-full bg-blue-400 rounded-full" style={{ width: `${d.score * 10}%` }} />
                    </div>
                    <p className="text-xs text-slate-500">{d.rationale}</p>
                    {d.evidence.length > 0 && (
                      <div className="mt-1 space-y-1">
                        {d.evidence.map((e, i) => (
                          <blockquote key={i} className="text-xs text-slate-400 italic border-l-2 border-slate-200 pl-2">
                            &ldquo;{e}&rdquo;
                          </blockquote>
                        ))}
                      </div>
                    )}
                    {label === "Domain Knowledge" && "conceptsDemonstrated" in d && (d as typeof ca.domainKnowledge).conceptsDemonstrated.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(d as typeof ca.domainKnowledge).conceptsDemonstrated.map((c) => (
                          <span key={c} className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Diff summary */}
        {data.receipts?.diffSummary && (
          <div className="bg-white rounded-lg border border-slate-200 p-3">
            <p className="text-xs font-semibold text-slate-600 mb-2 uppercase tracking-wider">Revision Summary</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-900">{data.receipts.diffSummary.totalCheckpoints}</div>
                <div className="text-slate-500">checkpoints</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{data.receipts.diffSummary.meaningfulRevisions}</div>
                <div className="text-slate-500">meaningful</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Scoring controls */}
      <div className="w-80 overflow-auto p-4 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">Scoring</h3>

        {/* Output scoring */}
        <div className="bg-white rounded-lg border border-slate-200 p-3">
          <p className="text-xs font-semibold text-slate-900 mb-3">OUTPUT SCORE</p>
          <div className="space-y-3">
            {outputScores.map((dim, i) => (
              <div key={dim.dimension}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-600 truncate flex-1">{dim.dimension}</span>
                  <div className="flex items-center gap-1 ml-2">
                    <span className="text-xs text-slate-400">Sugg: {dim.suggestedScore}</span>
                    <select
                      value={dim.finalScore}
                      onChange={(e) => {
                        const s = [...outputScores];
                        s[i] = { ...s[i], finalScore: Number(e.target.value) };
                        setOutputScores(s);
                      }}
                      className="text-xs border border-slate-300 rounded px-1 py-0.5 ml-1"
                    >
                      {[0, 1, 2, 3, 4, 5].map((v) => <option key={v} value={v}>{v}</option>)}
                    </select>
                    <span className="text-xs text-slate-400">/5</span>
                  </div>
                </div>
                <input
                  placeholder="Note (optional)"
                  value={dim.reason}
                  onChange={(e) => {
                    const s = [...outputScores];
                    s[i] = { ...s[i], reason: e.target.value };
                    setOutputScores(s);
                  }}
                  className="w-full text-xs border border-slate-200 rounded px-2 py-1 placeholder-slate-300"
                />
              </div>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between text-sm">
            <span className="text-slate-500">Total</span>
            <span className="font-bold text-slate-900">{outputTotal}/{outputMax}</span>
          </div>
          <input
            placeholder="Override reason (if changed from suggested)"
            value={outputOverride}
            onChange={(e) => setOutputOverride(e.target.value)}
            className="mt-2 w-full text-xs border border-slate-200 rounded px-2 py-1 placeholder-slate-300"
          />
        </div>

        {/* Effort scoring */}
        <div className="bg-white rounded-lg border border-slate-200 p-3">
          <p className="text-xs font-semibold text-slate-900 mb-3">EFFORT SCORE</p>
          <div className="space-y-2">
            {effortScores.map((dim, i) => (
              <div key={dim.dimension} className="flex items-center justify-between">
                <span className="text-xs text-slate-600 truncate flex-1">{dim.dimension}</span>
                <div className="flex items-center gap-1">
                  <select
                    value={dim.finalScore}
                    onChange={(e) => {
                      const s = [...effortScores];
                      s[i] = { ...s[i], finalScore: Number(e.target.value) };
                      setEffortScores(s);
                    }}
                    className="text-xs border border-slate-300 rounded px-1 py-0.5"
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => <option key={v} value={v}>{v}</option>)}
                  </select>
                  <span className="text-xs text-slate-400">/10</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between text-sm">
            <span className="text-slate-500">Total</span>
            <span className="font-bold text-slate-900">{effortTotal}/{effortMax}</span>
          </div>
        </div>

        {/* Weighted final */}
        <div className="bg-blue-600 rounded-lg p-3 text-white text-center">
          <p className="text-xs opacity-75 uppercase tracking-wider">Weighted Final</p>
          <p className="text-3xl font-bold mt-1">{weighted}<span className="text-lg opacity-75">/100</span></p>
          <p className="text-xs opacity-75 mt-1">Output {outW}% · Effort {effW}%</p>
        </div>

        {/* Feedback */}
        <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-2">
          <p className="text-xs font-semibold text-slate-900">FEEDBACK</p>
          <div>
            <p className="text-xs text-slate-500 mb-1">Strengths</p>
            {strengths.map((s, i) => (
              <input key={i} value={s} onChange={(e) => { const arr = [...strengths]; arr[i] = e.target.value; setStrengths(arr); }}
                placeholder={`Strength ${i + 1}`}
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 mb-1.5 placeholder-slate-300" />
            ))}
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Improvements</p>
            {improvements.map((s, i) => (
              <input key={i} value={s} onChange={(e) => { const arr = [...improvements]; arr[i] = e.target.value; setImprovements(arr); }}
                placeholder={`Improvement ${i + 1}`}
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 mb-1.5 placeholder-slate-300" />
            ))}
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Recommended Drill</p>
            <select value={drillRec} onChange={(e) => setDrillRec(e.target.value)}
              className="w-full text-xs border border-slate-200 rounded px-2 py-1">
              <option value="thesis">Thesis Strengthening</option>
              <option value="evidence">Evidence & Citation</option>
              <option value="counterargument">Counterargument</option>
              <option value="structure">Structure & Organization</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleConfirm}
          disabled={saving || data.session.status === "REVIEWED"}
          className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-3 rounded-lg text-sm font-semibold transition-colors"
        >
          {data.session.status === "REVIEWED" ? "Already Reviewed ✓" : saving ? "Saving..." : "Confirm & Complete Review"}
        </button>
      </div>
    </div>
  );
}
