import { Separator } from "@/components/ui/separator";
import { formatShortTime } from "@/lib/utils";
import type { AiInteractionSummary, PromptTraceSummary } from "@/types";

const TYPE_COLORS: Record<string, string> = {
  critique: "bg-purple-100 text-purple-700",
  gaps: "bg-orange-100 text-orange-700",
  structure: "bg-blue-100 text-blue-700",
  explain: "bg-teal-100 text-teal-700",
  edit_selection: "bg-indigo-100 text-indigo-700",
  edit_draft: "bg-indigo-100 text-indigo-700",
  custom: "bg-slate-100 text-slate-600",
};

const STATUS_COLORS: Record<string, string> = {
  PROPOSED: "bg-slate-200 text-slate-700",
  APPLIED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
};

interface PromptTraceTimelineProps {
  interactions: AiInteractionSummary[];
  summary?: PromptTraceSummary;
}

export function PromptTraceTimeline({ interactions, summary }: PromptTraceTimelineProps) {
  if (!interactions.length) {
    return <p className="text-sm text-slate-400 italic">No AI interactions recorded.</p>;
  }

  return (
    <div className="space-y-3">
      {interactions.map((ai) => {
        const type = ai.promptType ?? "custom";
        const colorClass = TYPE_COLORS[type] ?? TYPE_COLORS.custom;
        return (
          <div key={ai.id} className="flex items-start gap-3">
            <span className="text-xs text-slate-400 flex-shrink-0 mt-0.5 w-14 text-right font-mono">
              {formatShortTime(ai.createdAt)}
            </span>
            <div className="min-w-0 flex-1">
              <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded ${colorClass}`}>
                {type}
              </span>
              {ai.intent === "edit" && ai.editStatus && (
                <span className={`inline-block ml-1 text-xs font-medium px-2 py-0.5 rounded ${STATUS_COLORS[ai.editStatus] ?? STATUS_COLORS.PROPOSED}`}>
                  {ai.editStatus}
                </span>
              )}
              <p className="text-sm text-slate-600 mt-1 line-clamp-2">{ai.prompt}</p>
              {ai.scores && (
                <div className="mt-1.5">
                  <div className="flex gap-2 items-center flex-wrap">
                    {[
                      { label: "Engage", score: ai.scores.engagementScore, color: "bg-blue-400" },
                      { label: "Critical", score: ai.scores.criticalThinkingScore, color: "bg-amber-400" },
                      { label: "Domain", score: ai.scores.domainKnowledgeScore, color: "bg-purple-400" },
                      { label: "Revision", score: ai.scores.revisionIntegrationScore, color: "bg-green-400" },
                    ].map(({ label, score, color }) => (
                      <div key={label} className="flex items-center gap-1" title={`${label}: ${score}/10`}>
                        <span className="text-xs text-slate-500 font-medium">{label}</span>
                        <div className="w-12 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${color} rounded-full`} style={{ width: `${(score ?? 0) * 10}%` }} />
                        </div>
                        <span className="text-xs text-slate-600 font-semibold">{score}</span>
                      </div>
                    ))}
                  </div>
                  {ai.scores.knowledgeFacts.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {ai.scores.knowledgeFacts.map((dimension, i) => (
                        <span key={i} className="text-xs bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded font-medium" title={`Rubric dimension: ${dimension}`}>
                          {dimension}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {summary && (
        <>
          <Separator className="my-3" />
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>{summary.learningOriented}/{summary.totalPrompts} learning-oriented</span>
            {summary.directAnswer > 0 && (
              <span className="text-amber-600 font-medium">{summary.directAnswer} direct answers</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
