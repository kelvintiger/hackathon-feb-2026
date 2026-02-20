"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";
import type { ReviewData, HumanScoreDimension } from "@/types";
import { formatDate, formatRelativeTime } from "@/lib/utils";
import { PromptTraceTimeline } from "@/components/scoring/PromptTraceTimeline";
import { RubricScoringCard } from "@/components/scoring/RubricScoringCard";
import { EffortCriterionCard } from "@/components/scoring/EffortCriterionCard";
import { FeedbackForm } from "@/components/scoring/FeedbackForm";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/workspace/CodeEditor";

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

function estimateWrappedLineCount(content: string, wrapAtChars: number): number {
  const lines = content.split(/\r?\n/);
  return lines.reduce((total, line) => {
    const visual = Math.max(1, Math.ceil(line.length / wrapAtChars));
    return total + visual;
  }, 0);
}

function GraderSkeleton() {
  return (
    <div className="h-full flex overflow-hidden animate-pulse">
      <div className="flex-1 p-6 border-r border-slate-200 space-y-4">
        <div className="h-5 w-40 bg-slate-200 rounded" />
        <div className="h-4 w-60 bg-slate-100 rounded" />
        <div className="mt-4 bg-slate-50 rounded-xl p-5 border border-slate-100 space-y-2">
          {[100, 92, 88, 95, 80, 75, 90, 85, 78, 96].map((w, i) => (
            <div key={i} className="h-3 bg-slate-200 rounded" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
      <div className="w-80 p-4 space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 bg-slate-100 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export default function ReviewPage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const [data, setData] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [outputScores, setOutputScores] = useState<HumanScoreDimension[]>([]);
  const [strengths, setStrengths] = useState(["", ""]);
  const [improvements, setImprovements] = useState(["", ""]);
  const [drillRec, setDrillRec] = useState("evidence");
  const [effortScores, setEffortScores] = useState<HumanScoreDimension[]>([]);
  const [outputOverride, setOutputOverride] = useState("");
  const [effortOverride, setEffortOverride] = useState("");
  const [saving, setSaving] = useState(false);
  const [blindMode, setBlindMode] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadReview() {
      const d: ReviewData = await fetch(`/api/tester/review/${params.sessionId}`).then((r) => r.json());
      if (cancelled) return;

      const submittedAt = d.session.submittedAt ? new Date(d.session.submittedAt) : null;
      const outputHumanFresh = d.humanScores.output && submittedAt && new Date(d.humanScores.output.createdAt) >= submittedAt;
      const effortHumanFresh = d.humanScores.effort && submittedAt && new Date(d.humanScores.effort.createdAt) >= submittedAt;

      setData(d);
      setOutputScores(outputHumanFresh ? d.humanScores.output!.dimensions : (d.suggestedScores.output?.dimensions.map(toHumanDim) ?? []));

      // Build effort scores from the dedicated EffortQ3Score table
      if (effortHumanFresh) {
        setEffortScores(d.humanScores.effort!.dimensions);
      } else if (d.effortQ3Score) {
        const q3 = d.effortQ3Score;
        setEffortScores([
          { dimension: "Engagement Quality", suggestedScore: q3.engagementQuality, finalScore: q3.engagementQuality, reason: "" },
          { dimension: "Critical Thinking", suggestedScore: q3.criticalThinking, finalScore: q3.criticalThinking, reason: "" },
          { dimension: "Domain Knowledge", suggestedScore: q3.domainKnowledge, finalScore: q3.domainKnowledge, reason: "" },
          { dimension: "Revision Integration", suggestedScore: q3.revisionIntegration, finalScore: q3.revisionIntegration, reason: "" },
        ]);
        console.log("[review] Loaded effort scores from EffortQ3Score:", q3);
      } else {
        console.warn("[review] No EffortQ3Score found — effort section will be empty");
        setEffortScores([]);
      }

      if (outputHumanFresh && d.humanScores.output?.overrideReason) {
        setOutputOverride(d.humanScores.output.overrideReason);
      }
      if (effortHumanFresh && d.humanScores.effort?.overrideReason) {
        setEffortOverride(d.humanScores.effort.overrideReason);
      }

      if (d.feedback) {
        setStrengths([d.feedback.strengths[0] ?? "", d.feedback.strengths[1] ?? ""]);
        setImprovements([d.feedback.improvements[0] ?? "", d.feedback.improvements[1] ?? ""]);
        setDrillRec(d.feedback.drillRecommendation ?? "evidence");
      }
    }
    loadReview().finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params.sessionId]);

  const outputMax = data?.suggestedScores.output?.dimensions.reduce((s, d) => s + d.maxScore, 0) ?? 20;
  const outputTotal = outputScores.reduce((s, d) => s + d.finalScore, 0);
  const outputPct = Math.round((outputTotal / outputMax) * 100 * 10) / 10;

  const effortMax = data?.effortQ3Score ? 40 : (data?.suggestedScores.effort?.dimensions.reduce((s, d) => s + d.maxScore, 0) ?? 40);
  const effortTotal = effortScores.reduce((s, d) => s + d.finalScore, 0);
  const effortPct = Math.round((effortTotal / effortMax) * 100 * 10) / 10;
  const finalArtifact = data?.finalDraft?.content ?? "No content";
  const wrapEstimate = data?.assignment.type === "CODING" ? 96 : 72;
  const artifactLineCount = Math.max(1, estimateWrappedLineCount(finalArtifact, wrapEstimate));
  const artifactEditorHeight = Math.min(4800, Math.max(220, artifactLineCount * 22 + 24));
  const reviewArtifactLanguage = data?.assignment.type === "CODING" ? inferCodeLanguage(finalArtifact) : "markdown";

  function updateOutputScore(index: number, updated: HumanScoreDimension) {
    setOutputScores((prev) => prev.map((d, i) => (i === index ? updated : d)));
  }

  function updateEffortScore(index: number, updated: HumanScoreDimension) {
    setEffortScores((prev) => prev.map((d, i) => (i === index ? updated : d)));
  }

  async function handleConfirm() {
    setSaving(true);
    try {
      const userId = localStorage.getItem("userId") ?? "tester-1";
      const h = { "Content-Type": "application/json", "x-user-id": userId };
      const sid = params.sessionId;
      const [outputRes, effortRes, feedbackRes] = await Promise.all([
        fetch("/api/scoring/human", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, type: "OUTPUT", dimensions: outputScores, totalScore: outputTotal, overrideReason: outputOverride }) }),
        fetch("/api/scoring/human", { method: "POST", headers: h, body: JSON.stringify({ sessionId: sid, type: "EFFORT", dimensions: effortScores, totalScore: effortTotal, overrideReason: effortOverride }) }),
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

  const receipts = data.receipts;

  return (
    <div className="h-full flex overflow-hidden">
      {/* Left column: scrollable main content */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-3xl mx-auto px-6 py-6 space-y-8">

          {/* Header */}
          <div>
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

          {/* Final draft */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Final Draft</h3>
            <div className="pt-3 bg-white rounded-xl border border-slate-200 overflow-hidden">
              <CodeEditor
                code={finalArtifact}
                onChange={() => {}}
                readOnly
                language={reviewArtifactLanguage}
                height={`${artifactEditorHeight}px`}
                nonInteractive
                showLineNumbers={data.assignment.type === "CODING"}
              />
            </div>
            {blindMode && data.session.reflection && (
              <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <p className="text-xs font-medium text-slate-600 uppercase tracking-wider mb-1">Reflection</p>
                <p className="text-sm text-slate-500">Hidden during blind review to reduce identity leakage.</p>
              </div>
            )}
            {!blindMode && data.session.reflection && (
              <div className="mt-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
                <p className="text-xs font-medium text-blue-700 uppercase tracking-wider mb-1">Reflection</p>
                <p className="text-sm text-blue-800 italic">&ldquo;{data.session.reflection}&rdquo;</p>
              </div>
            )}
          </section>

          {/* Prompt Trace */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Prompt Trace</h3>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <ErrorBoundary>
                <PromptTraceTimeline
                  interactions={data.aiInteractions}
                  summary={receipts?.promptTraceSummary}
                />
              </ErrorBoundary>
            </div>
          </section>

          {/* Rubric Scoring */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Rubric Scoring</h3>
            <div className="space-y-3">
              <ErrorBoundary>
                {data.assignment.rubric.map((dim, i) => {
                  const suggested = data.suggestedScores.output?.dimensions.find((d) => d.dimension === dim.dimension);
                  const humanDim = outputScores[i];
                  if (!humanDim) return null;
                  return (
                    <RubricScoringCard
                      key={dim.dimension}
                      rubricDimension={dim}
                      suggestedDimension={suggested}
                      value={humanDim}
                      onChange={(updated) => updateOutputScore(i, updated)}
                    />
                  );
                })}
              </ErrorBoundary>
            </div>
          </section>

          {/* Effort Scoring */}
          {effortScores.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Effort Scoring</h3>
              <div className="space-y-3">
                <ErrorBoundary>
                  {effortScores.map((dim, i) => {
                    const suggested = data.suggestedScores.effort?.dimensions.find((d) => d.dimension === dim.dimension);
                    const analysisMap: Record<string, "engagementQuality" | "criticalThinking" | "domainKnowledge" | "revisionIntegration"> = {
                      "Engagement Quality": "engagementQuality",
                      "Critical Thinking": "criticalThinking",
                      "Domain Knowledge": "domainKnowledge",
                      "Revision Integration": "revisionIntegration",
                    };
                    const analysisKey = analysisMap[dim.dimension];
                    const analysis = analysisKey ? data.effortAnalysis?.[analysisKey] : undefined;
                    return (
                      <EffortCriterionCard
                        key={dim.dimension}
                        dimension={dim.dimension}
                        maxScore={suggested?.maxScore ?? 10}
                        analysis={analysis}
                        value={dim}
                        onChange={(updated) => updateEffortScore(i, updated)}
                      />
                    );
                  })}
                </ErrorBoundary>
              </div>
            </section>
          )}

        </div>
      </div>

      {/* Right column: sticky summary + feedback */}
      <div className="w-80 flex-shrink-0 border-l border-slate-200 overflow-auto">
        <div className="p-4 space-y-4">

          {/* Revision summary */}
          {receipts?.diffSummary && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-2">Revision Summary</p>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div>
                  <div className="text-xl font-bold text-slate-900">{receipts.diffSummary.totalCheckpoints}</div>
                  <div className="text-[10px] text-slate-500">checkpoints</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-green-600">{receipts.diffSummary.meaningfulRevisions}</div>
                  <div className="text-[10px] text-slate-500">meaningful</div>
                </div>
              </div>
            </div>
          )}

          {/* Score */}
          <div className="bg-blue-600 text-white rounded-xl p-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80 mb-1">Output Score</p>
            <div className="text-3xl font-bold">{outputPct}%</div>
            <div className="text-xs opacity-70 mt-1">
              {outputTotal}/{outputMax}
            </div>
          </div>

          {effortScores.length > 0 && (
            <div className="bg-purple-600 text-white rounded-xl p-4 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider opacity-80 mb-1">Effort Score</p>
              <div className="text-3xl font-bold">{effortPct}%</div>
              <div className="text-xs opacity-70 mt-1">
                {effortTotal}/{effortMax}
              </div>
            </div>
          )}

          {/* Output override reason */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
              Output Override Reason
            </label>
            <textarea
              className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none"
              rows={2}
              placeholder="Explain any output score override…"
              value={outputOverride}
              onChange={(e) => setOutputOverride(e.target.value)}
            />
          </div>

          {/* Effort override reason */}
          {effortScores.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wider mb-1">
                Effort Override Reason
              </label>
              <textarea
                className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none"
                rows={2}
                placeholder="Explain any effort score override…"
                value={effortOverride}
                onChange={(e) => setEffortOverride(e.target.value)}
              />
            </div>
          )}

          {/* Confirm button */}
          <button
            onClick={handleConfirm}
            disabled={saving}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors"
          >
            {saving ? "Saving…" : "Confirm & Complete Review"}
          </button>

          {/* Feedback form */}
          <div className="border-t border-slate-200 pt-4">
            <FeedbackForm
              strengths={strengths} improvements={improvements} drillRec={drillRec}
              onStrengthsChange={setStrengths} onImprovementsChange={setImprovements}
              onDrillRecChange={setDrillRec}
            />
          </div>

        </div>
      </div>
    </div>
  );
}
