"use client";

import type { RubricDimension, ScoreDimension, HumanScoreDimension, RubricLevel } from "@/types";

const DEFAULT_LEVELS: RubricLevel[] = [
  { score: 0, label: "None", description: "No evidence of this criterion" },
  { score: 1, label: "Minimal", description: "Very limited evidence; major gaps" },
  { score: 2, label: "Developing", description: "Partial evidence; significant room for improvement" },
  { score: 3, label: "Adequate", description: "Meets basic expectations with minor gaps" },
  { score: 4, label: "Proficient", description: "Clearly meets expectations; minor areas to strengthen" },
  { score: 5, label: "Exemplary", description: "Exceeds expectations; sophisticated and polished" },
];

interface RubricScoringCardProps {
  rubricDimension: RubricDimension;
  suggestedDimension: ScoreDimension | undefined;
  value: HumanScoreDimension;
  onChange: (updated: HumanScoreDimension) => void;
}

export function RubricScoringCard({ rubricDimension, suggestedDimension, value, onChange }: RubricScoringCardProps) {
  const levels = rubricDimension.levels ?? DEFAULT_LEVELS;
  const selectedScore = value.finalScore;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-semibold text-slate-900 text-sm">{rubricDimension.dimension}</h4>
          <span className="text-xs text-slate-400 flex-shrink-0">/ {rubricDimension.maxPoints}</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{rubricDimension.description}</p>
      </div>

      {suggestedDimension?.rationale && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
          <p className="text-[11px] font-medium text-blue-700 uppercase tracking-wider mb-1">AI Rationale</p>
          <p className="text-xs text-blue-800">{suggestedDimension.rationale}</p>
          {suggestedDimension.excerpts && suggestedDimension.excerpts.length > 0 && (
            <div className="mt-1.5 space-y-1">
              {suggestedDimension.excerpts.map((ex, i) => (
                <p key={i} className="text-[11px] text-blue-700 italic border-l-2 border-blue-300 pl-2">&ldquo;{ex}&rdquo;</p>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {levels.map((level) => {
          const isSelected = selectedScore === level.score;
          const isSuggested = suggestedDimension?.score === level.score;
          return (
            <button
              key={level.score}
              onClick={() => onChange({ ...value, finalScore: level.score })}
              className={`relative flex flex-col items-center text-center rounded-lg border-2 px-1 py-2 transition-all ${
                isSelected
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {isSuggested && (
                <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[9px] bg-amber-400 text-white px-1 rounded-full whitespace-nowrap">
                  AI
                </span>
              )}
              <span className={`text-base font-bold ${isSelected ? "text-blue-700" : "text-slate-700"}`}>
                {level.score}
              </span>
              <span className="text-[10px] font-medium leading-tight mt-0.5">{level.label}</span>
              <span className="text-[9px] text-slate-400 leading-tight mt-0.5 hidden sm:block">{level.description}</span>
            </button>
          );
        })}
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
