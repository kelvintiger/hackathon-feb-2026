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
    return <p className="text-xs text-slate-400 italic">No AI interactions recorded.</p>;
  }

  return (
    <div className="space-y-2">
      {interactions.map((ai) => {
        const type = ai.promptType ?? "custom";
        const colorClass = TYPE_COLORS[type] ?? TYPE_COLORS.custom;
        return (
          <div key={ai.id} className="flex items-start gap-2">
            <span className="text-[10px] text-slate-400 flex-shrink-0 mt-0.5 w-12 text-right">
              {formatShortTime(ai.createdAt)}
            </span>
            <div className="min-w-0 flex-1">
              <span className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded ${colorClass}`}>
                {type}
              </span>
              {ai.intent === "edit" && ai.editStatus && (
                <span className={`inline-block ml-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${STATUS_COLORS[ai.editStatus] ?? STATUS_COLORS.PROPOSED}`}>
                  {ai.editStatus}
                </span>
              )}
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
                      {ai.scores.knowledgeFacts.map((dimension, i) => (
                        <span key={i} className="text-[9px] bg-purple-50 text-purple-600 px-1 py-0.5 rounded" title={`Rubric dimension: ${dimension}`}>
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
          <Separator className="my-2" />
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>{summary.learningOriented}/{summary.totalPrompts} learning-oriented</span>
            {summary.directAnswer > 0 && (
              <span className="text-amber-600">{summary.directAnswer} direct answers</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
