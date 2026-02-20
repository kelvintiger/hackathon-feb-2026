import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { HumanScoreDimension } from "@/types";

interface ManualScoringPanelProps {
  outputScores: HumanScoreDimension[];
  effortScores: HumanScoreDimension[];
  onOutputScoreChange: (scores: HumanScoreDimension[]) => void;
  onEffortScoreChange: (scores: HumanScoreDimension[]) => void;
  outputOverride: string;
  onOutputOverrideChange: (val: string) => void;
  outputMax: number;
  effortMax: number;
  outputWeight: number;
  effortWeight: number;
  weighted: number;
  onConfirm: () => void;
  saving: boolean;
  alreadyReviewed: boolean;
}

export function ManualScoringPanel({
  outputScores,
  effortScores,
  onOutputScoreChange,
  onEffortScoreChange,
  outputOverride,
  onOutputOverrideChange,
  outputMax,
  effortMax,
  outputWeight,
  effortWeight,
  weighted,
  onConfirm,
  saving,
  alreadyReviewed,
}: ManualScoringPanelProps) {
  const outputTotal = outputScores.reduce((s, d) => s + d.finalScore, 0);
  const effortTotal = effortScores.reduce((s, d) => s + d.finalScore, 0);

  function updateOutputScore(i: number, field: keyof HumanScoreDimension, value: string | number) {
    const next = [...outputScores];
    next[i] = { ...next[i], [field]: value };
    onOutputScoreChange(next);
  }

  function updateEffortScore(i: number, field: keyof HumanScoreDimension, value: string | number) {
    const next = [...effortScores];
    next[i] = { ...next[i], [field]: value };
    onEffortScoreChange(next);
  }

  return (
    <div className="space-y-4">
      {/* Output scoring */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <p className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
          Output Score
        </p>
        <div className="space-y-3">
          {outputScores.map((dim, i) => (
            <div key={dim.dimension}>
              <div className="flex items-center justify-between mb-1.5">
                <Label className="text-sm text-slate-700 truncate flex-1 font-medium">{dim.dimension}</Label>
                <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                  <span className="text-xs text-slate-400">Sugg: {dim.suggestedScore}</span>
                  <Select
                    value={String(dim.finalScore)}
                    onValueChange={(v) => updateOutputScore(i, "finalScore", Number(v))}
                  >
                    <SelectTrigger className="h-7 w-16 text-sm px-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[0, 1, 2, 3, 4, 5].map((v) => (
                        <SelectItem key={v} value={String(v)} className="text-sm">
                          {v}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-xs text-slate-500 font-medium">/5</span>
                </div>
              </div>
              <Input
                placeholder="Note (optional)"
                value={dim.reason}
                onChange={(e) => updateOutputScore(i, "reason", e.target.value)}
                className="h-8 text-sm placeholder:text-slate-300"
              />
            </div>
          ))}
        </div>
        <Separator className="my-2" />
        <div className="flex justify-between text-base">
          <span className="text-slate-600 font-medium">Total</span>
          <span className="font-bold text-slate-900">{outputTotal}/{outputMax}</span>
        </div>
        <Input
          placeholder="Override reason (if changed from suggested)"
          value={outputOverride}
          onChange={(e) => onOutputOverrideChange(e.target.value)}
          className="mt-2 h-8 text-sm placeholder:text-slate-300"
        />
      </div>

      {/* Effort scoring */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <p className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">
          Effort Score
        </p>
        <div className="space-y-2.5">
          {effortScores.map((dim, i) => (
            <div key={dim.dimension} className="flex items-center justify-between">
              <Label className="text-sm text-slate-700 truncate flex-1 font-medium">{dim.dimension}</Label>
              <div className="flex items-center gap-1.5">
                <Select
                  value={String(dim.finalScore)}
                  onValueChange={(v) => updateEffortScore(i, "finalScore", Number(v))}
                >
                  <SelectTrigger className="h-7 w-16 text-sm px-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
                      <SelectItem key={v} value={String(v)} className="text-sm">
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs text-slate-500 font-medium">/10</span>
              </div>
            </div>
          ))}
        </div>
        <Separator className="my-2" />
        <div className="flex justify-between text-base">
          <span className="text-slate-600 font-medium">Total</span>
          <span className="font-bold text-slate-900">{effortTotal}/{effortMax}</span>
        </div>
      </div>

      {/* Weighted final */}
      <div className="bg-blue-600 rounded-xl p-4 text-white text-center">
        <p className="text-xs opacity-75 uppercase tracking-wider font-semibold">Weighted Final</p>
        <p className="text-4xl font-bold mt-1">
          {weighted}
          <span className="text-xl opacity-75">/100</span>
        </p>
        <p className="text-xs opacity-75 mt-1">
          Output {outputWeight}% · Effort {effortWeight}%
        </p>
      </div>

      {/* Confirm button */}
      <Button
        onClick={onConfirm}
        disabled={saving || alreadyReviewed}
        className="w-full bg-green-600 hover:bg-green-700 text-white"
        size="lg"
      >
        {alreadyReviewed
          ? "Already Reviewed ✓"
          : saving
          ? "Saving..."
          : "Confirm & Complete Review"}
      </Button>
    </div>
  );
}
