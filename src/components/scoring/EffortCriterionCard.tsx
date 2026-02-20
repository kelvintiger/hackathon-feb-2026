"use client";

import type { ConversationDimensionAnalysis, DomainKnowledgeAnalysis, HumanScoreDimension } from "@/types";

const EFFORT_LEVEL_GUIDE = [
  { range: "0–3", label: "Low", description: "Minimal or surface-level engagement; no meaningful application", color: "text-red-600 bg-red-50" },
  { range: "4–6", label: "Medium", description: "Some engagement; partial application of feedback or domain knowledge", color: "text-amber-600 bg-amber-50" },
  { range: "7–10", label: "High", description: "Consistent, purposeful engagement; strong integration and critical thinking", color: "text-green-700 bg-green-50" },
];

interface EffortCriterionCardProps {
  dimension: string;
  maxScore: number;
  analysis: ConversationDimensionAnalysis | DomainKnowledgeAnalysis | undefined;
  value: HumanScoreDimension;
  onChange: (updated: HumanScoreDimension) => void;
}

export function EffortCriterionCard({ dimension, maxScore, analysis, value, onChange }: EffortCriterionCardProps) {
  const score = value.finalScore;
  const isDomainKnowledge = analysis && "conceptsDemonstrated" in analysis;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-semibold text-slate-900 text-sm">{dimension}</h4>
      </div>

      {/* Level guide */}
      <div className="flex gap-1.5">
        {EFFORT_LEVEL_GUIDE.map((g) => (
          <div key={g.range} className={`flex-1 rounded-lg px-2 py-1.5 ${g.color}`}>
            <div className="text-[11px] font-bold">{g.range} — {g.label}</div>
            <div className="text-[10px] leading-tight mt-0.5 opacity-80">{g.description}</div>
          </div>
        ))}
      </div>

      {analysis && (
        <div className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 space-y-1.5">
          <p className="text-[11px] font-medium text-slate-600 uppercase tracking-wider">AI Analysis</p>
          <p className="text-xs text-slate-700">{analysis.rationale}</p>
          {analysis.evidence.length > 0 && (
            <ul className="space-y-0.5">
              {analysis.evidence.map((ev, i) => (
                <li key={i} className="text-[11px] text-slate-500 flex gap-1.5">
                  <span className="text-slate-400 flex-shrink-0">•</span>
                  <span>{ev}</span>
                </li>
              ))}
            </ul>
          )}
          {isDomainKnowledge && (analysis as DomainKnowledgeAnalysis).conceptsDemonstrated?.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {(analysis as DomainKnowledgeAnalysis).conceptsDemonstrated.map((c, i) => (
                <span key={i} className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">{c}</span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Score selector */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Score</span>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              max={maxScore}
              step={1}
              value={score}
              onChange={(e) => onChange({ ...value, finalScore: Number(e.target.value) })}
              onBlur={(e) => {
                const clamped = Math.max(0, Math.min(maxScore, Number(e.target.value) || 0));
                if (clamped !== score) onChange({ ...value, finalScore: clamped });
              }}
              className="w-20 text-sm font-bold text-slate-900 border border-slate-200 rounded-lg px-2 py-1 text-center focus:outline-none focus:ring-1 focus:ring-blue-400"
            />
            <span className="text-xs text-slate-400">/ {maxScore}</span>
          </div>
        </div>
      </div>

      <textarea
        className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-400 resize-none"
        rows={2}
        placeholder="Override note (optional)…"
        value={value.reason}
        onChange={(e) => onChange({ ...value, reason: e.target.value })}
      />
    </div>
  );
}
