"use client";

import { BarChart, Bar, XAxis, Cell, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PercentileData } from "@/types";

interface PercentileCardProps {
  percentiles: PercentileData;
}

const STATS = [
  { key: "overall" as const, label: "Overall" },
  { key: "output" as const, label: "Output" },
  { key: "effort" as const, label: "Effort" },
];

export function PercentileCard({ percentiles }: PercentileCardProps) {
  const chartData = percentiles.distribution.bins.map((b, i) => ({
    bin: b,
    count: percentiles.distribution.counts[i],
  }));

  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900">Your Percentile</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {STATS.map(({ key, label }) => (
            <div key={key} className="text-center bg-slate-50 rounded-lg p-3">
              <div className="text-3xl font-bold text-blue-600">
                {percentiles[key].percentile}
                <span className="text-base text-slate-400">th</span>
              </div>
              <div className="text-sm text-slate-600 mt-0.5 font-medium">{label}</div>
            </div>
          ))}
        </div>

        <p className="text-sm text-slate-500 mb-2 font-medium">Cohort distribution</p>
        <ResponsiveContainer width="100%" height={90}>
          <BarChart data={chartData} barCategoryGap="10%">
            <XAxis dataKey="bin" tick={{ fontSize: 11, fill: "#64748b" }} />
            <Bar dataKey="count" radius={[2, 2, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.bin === percentiles.distribution.learnerBin ? "#2563eb" : "#e2e8f0"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-center text-slate-500 mt-1">
          Blue bar = you · {percentiles.overall.totalLearners} learners in cohort
        </p>
      </CardContent>
    </Card>
  );
}
