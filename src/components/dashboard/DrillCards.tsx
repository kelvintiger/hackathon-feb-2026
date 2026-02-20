import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardData } from "@/types";

interface DrillCardsProps {
  drills: DashboardData["drills"];
  onDrill: (prompt: string) => void;
}

export function DrillCards({ drills, onDrill }: DrillCardsProps) {
  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900">Practice Drills</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {drills.map((drill) => (
            <button
              key={drill.id}
              onClick={() => onDrill(drill.prompt)}
              className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-colors"
            >
              <div className="w-7 h-7 rounded-md bg-blue-100 flex items-center justify-center flex-shrink-0">
                <span className="text-blue-600 text-xs font-bold">▶</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800">{drill.title}</p>
                <p className="text-xs text-slate-400 truncate">
                  {drill.prompt.substring(0, 60)}...
                </p>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
