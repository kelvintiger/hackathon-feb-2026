import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RubricDeltaChart } from "./RubricDeltaChart";
import { PromptTraceTimeline } from "./PromptTraceTimeline";
import type { AiInteractionSummary, ReceiptsData } from "@/types";

interface ReceiptsViewProps {
  receipts: ReceiptsData | null;
  aiInteractions: AiInteractionSummary[];
}

export function ReceiptsView({ receipts, aiInteractions }: ReceiptsViewProps) {
  return (
    <div className="space-y-3">
      {/* Rubric Improvement */}
      {receipts?.rubricDeltas && receipts.rubricDeltas.length > 0 && (
        <Card className="border-slate-200">
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              Rubric Improvement
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <RubricDeltaChart deltas={receipts.rubricDeltas} />
          </CardContent>
        </Card>
      )}

      {/* Prompt Trace */}
      <Card className="border-slate-200">
        <CardHeader className="py-3 px-4">
          <CardTitle className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
            Prompt Trace
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          <PromptTraceTimeline
            interactions={aiInteractions}
            summary={receipts?.promptTraceSummary}
          />
        </CardContent>
      </Card>

      {/* Revision Summary */}
      {receipts?.diffSummary && (
        <Card className="border-slate-200">
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              Revision Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div>
                <div className="text-2xl font-bold text-slate-900">
                  {receipts.diffSummary.totalCheckpoints}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">checkpoints</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {receipts.diffSummary.meaningfulRevisions}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">meaningful</div>
              </div>
            </div>
            {receipts.reflectionExcerpt && (
              <>
                <Separator className="my-3" />
                <p className="text-[10px] text-slate-500 italic line-clamp-3">
                  &ldquo;{receipts.reflectionExcerpt}&rdquo;
                </p>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* AI Edit Trail */}
      {receipts?.agentEditSummary && (
        <Card className="border-slate-200">
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              AI Edit Trail
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-lg font-bold text-slate-900">{receipts.agentEditSummary.proposedEdits}</div>
                <div className="text-[10px] text-slate-500">proposed</div>
              </div>
              <div>
                <div className="text-lg font-bold text-green-600">{receipts.agentEditSummary.appliedEdits}</div>
                <div className="text-[10px] text-slate-500">applied</div>
              </div>
              <div>
                <div className="text-lg font-bold text-red-600">{receipts.agentEditSummary.rejectedEdits}</div>
                <div className="text-[10px] text-slate-500">rejected</div>
              </div>
            </div>
            <Separator className="my-3" />
            <div className="text-xs text-slate-600 space-y-1">
              <p>Avg edit size: <span className="font-medium">{receipts.agentEditSummary.avgEditSize}</span> chars</p>
              <p>Post-apply refinement: <span className="font-medium">{receipts.agentEditSummary.postApplyManualRefinementRate}%</span></p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
