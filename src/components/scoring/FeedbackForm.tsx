import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DRILL_OPTIONS = [
  { value: "thesis", label: "Thesis Strengthening" },
  { value: "evidence", label: "Evidence & Citation" },
  { value: "counterargument", label: "Counterargument" },
  { value: "structure", label: "Structure & Organization" },
];

interface FeedbackFormProps {
  strengths: string[];
  improvements: string[];
  drillRec: string;
  onStrengthsChange: (val: string[]) => void;
  onImprovementsChange: (val: string[]) => void;
  onDrillRecChange: (val: string) => void;
}

export function FeedbackForm({
  strengths,
  improvements,
  drillRec,
  onStrengthsChange,
  onImprovementsChange,
  onDrillRecChange,
}: FeedbackFormProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
      <p className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Feedback</p>

      <div className="space-y-2">
        <Label className="text-sm text-slate-600 font-medium">Strengths</Label>
        {strengths.map((s, i) => (
          <Input
            key={i}
            value={s}
            onChange={(e) => {
              const arr = [...strengths];
              arr[i] = e.target.value;
              onStrengthsChange(arr);
            }}
            placeholder={`Strength ${i + 1}`}
            className="h-8 text-sm placeholder:text-slate-300"
          />
        ))}
      </div>

      <div className="space-y-2">
        <Label className="text-sm text-slate-600 font-medium">Improvements</Label>
        {improvements.map((s, i) => (
          <Input
            key={i}
            value={s}
            onChange={(e) => {
              const arr = [...improvements];
              arr[i] = e.target.value;
              onImprovementsChange(arr);
            }}
            placeholder={`Improvement ${i + 1}`}
            className="h-8 text-sm placeholder:text-slate-300"
          />
        ))}
      </div>

      {/* <div className="space-y-1.5">
        <Label className="text-xs text-slate-500">Recommended Drill</Label>
        <Select value={drillRec} onValueChange={onDrillRecChange}>
          <SelectTrigger className="h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DRILL_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} className="text-xs">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div> */}
    </div>
  );
}
