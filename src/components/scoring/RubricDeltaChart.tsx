import type { RubricDelta } from "@/types";

interface RubricDeltaChartProps {
  deltas: RubricDelta[];
}

export function RubricDeltaChart({ deltas }: RubricDeltaChartProps) {
  if (!deltas.length) return <p className="text-sm text-slate-400 italic">No rubric delta data.</p>;

  return (
    <div className="space-y-4">
      {deltas.map((d) => (
        <div key={d.dimension}>
          <div className="flex justify-between text-sm text-slate-700 mb-1.5">
            <span className="truncate max-w-[140px] font-semibold">{d.dimension}</span>
            <span className={d.delta > 0 ? "text-green-600 font-bold" : "text-slate-400 font-medium"}>
              {d.draft0Score} → {d.finalScore}
              {d.delta > 0 && <span className="ml-1.5 text-green-500">(+{d.delta})</span>}
              {d.delta < 0 && <span className="ml-1.5 text-red-500">({d.delta})</span>}
            </span>
          </div>
          {/* Stacked bar: draft0 in slate, improvement in green */}
          <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-slate-300 rounded-full"
              style={{ width: `${(d.draft0Score / 5) * 100}%` }}
            />
            {d.delta > 0 && (
              <div
                className="absolute inset-y-0 bg-green-400 rounded-full"
                style={{
                  left: `${(d.draft0Score / 5) * 100}%`,
                  width: `${(d.delta / 5) * 100}%`,
                }}
              />
            )}
          </div>
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>Draft 0</span>
            <span>Final</span>
          </div>
        </div>
      ))}
    </div>
  );
}
