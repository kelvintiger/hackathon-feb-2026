"use client";

import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardData } from "@/types";

interface SkillMapProps {
  skillMap: DashboardData["skillMap"];
}

const TREND_ARROW: Record<string, string> = { up: "↑", down: "↓", stable: "→" };
const TREND_COLOR: Record<string, string> = {
  up: "text-green-600",
  down: "text-red-500",
  stable: "text-slate-400",
};

export function SkillMap({ skillMap }: SkillMapProps) {
  const radarData = skillMap.map((d) => ({
    subject: d.dimension.split(" ")[0],
    score: d.score,
    fullMark: d.maxScore,
  }));

  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900">Skill Map</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 13, fill: "#475569", fontWeight: 600 }} />
            <Radar name="Score" dataKey="score" stroke="#2563eb" strokeWidth={2} fill="#2563eb" fillOpacity={0.25} />
          </RadarChart>
        </ResponsiveContainer>

        <div className="mt-3 space-y-2.5">
          {skillMap.map((d) => (
            <div key={d.dimension} className="flex items-center gap-2">
              <span className="text-sm text-slate-700 flex-1 truncate font-medium">{d.dimension}</span>
              <div className="w-24 h-2.5 bg-slate-100 rounded-full overflow-hidden flex-shrink-0">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${(d.score / d.maxScore) * 100}%` }}
                />
              </div>
              <span className="text-sm font-mono font-semibold text-slate-800 flex-shrink-0 w-10 text-right">
                {d.score}/{d.maxScore}
              </span>
              <span className={`text-base flex-shrink-0 ${TREND_COLOR[d.trend]}`}>
                {TREND_ARROW[d.trend]}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
