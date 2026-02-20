import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardData } from "@/types";

interface FocusAreasProps {
  focusAreas: DashboardData["focusAreas"];
  drills: DashboardData["drills"];
  onDrill: (prompt: string) => void;
}

export function FocusAreas({ focusAreas, drills, onDrill }: FocusAreasProps) {
  function getDrillForArea(area: DashboardData["focusAreas"][number], index: number) {
    return (
      drills.find((d) =>
        d.id.toLowerCase().includes(area.dimension.split(" ")[0].toLowerCase())
      ) ?? drills[index]
    );
  }

  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900">Top 3 Focus Areas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {focusAreas.map((area, i) => (
            <div
              key={area.dimension}
              className="flex items-start gap-4 p-3 rounded-lg border border-slate-100 bg-slate-50"
            >
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-slate-900 text-base">{area.dimension}</span>
                  <span className="text-sm text-slate-500 font-medium">{area.score}/{area.maxScore}</span>
                </div>
                <p className="text-sm text-slate-600 mb-1.5">{area.action}</p>
                {area.excerpt && (
                  <p className="text-sm text-slate-400 italic line-clamp-2">
                    &ldquo;{area.excerpt}&rdquo;
                  </p>
                )}
              </div>
              <Button
                size="sm"
                onClick={() => {
                  const drill = getDrillForArea(area, i);
                  if (drill) onDrill(drill.prompt);
                }}
                className="flex-shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-xs"
              >
                Practice Drill
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
