"use client";

import { useEffect, useState } from "react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, Cell } from "recharts";
import type { DashboardData, PercentileData } from "@/types";
import { useRouter } from "next/navigation";

const DEMO_ASSIGNMENT_ID = "assignment-1";

export default function DashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [percentiles, setPercentiles] = useState<PercentileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem("userId") ?? "learner-1";
    Promise.all([
      fetch("/api/learner/dashboard", { headers: { "x-user-id": userId } }).then((r) => r.json()),
      fetch(`/api/learner/percentiles/${DEMO_ASSIGNMENT_ID}`, { headers: { "x-user-id": userId } }).then((r) => r.json()),
    ]).then(([d, p]) => {
      setDashboard(d);
      setPercentiles(p);
    }).finally(() => setLoading(false));
  }, []);

  function openDrill(drill: { prompt: string }) {
    // Navigate to assignments and start a session; for demo, just show alert
    alert(`Practice drill:\n\n${drill.prompt}`);
  }

  if (loading) return <div className="p-6 text-slate-400 animate-pulse">Loading dashboard...</div>;
  if (!dashboard) return <div className="p-6 text-red-500">Failed to load dashboard</div>;

  const radarData = dashboard.skillMap.map((d) => ({
    subject: d.dimension.split(" ")[0], // short label
    score: d.score,
    fullMark: d.maxScore,
  }));

  return (
    <div className="p-6 max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your skill map and improvement plan</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Skill Map */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Skill Map</h2>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: "#64748b" }} />
              <Radar name="Score" dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="mt-3 space-y-1">
            {dashboard.skillMap.map((d) => (
              <div key={d.dimension} className="flex items-center gap-2">
                <span className="text-xs text-slate-600 flex-1">{d.dimension}</span>
                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(d.score / d.maxScore) * 100}%` }} />
                </div>
                <span className="text-xs font-mono text-slate-700">{d.score}/{d.maxScore}</span>
                <span className="text-xs">{d.trend === "up" ? "↑" : d.trend === "down" ? "↓" : "→"}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Percentile */}
        {percentiles && (
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900 mb-4">Your Percentile</h2>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: "Overall", value: percentiles.overall.percentile },
                { label: "Output", value: percentiles.output.percentile },
                { label: "Effort", value: percentiles.effort.percentile },
              ].map((p) => (
                <div key={p.label} className="text-center bg-slate-50 rounded-lg p-3">
                  <div className="text-2xl font-bold text-blue-600">{p.value}<span className="text-sm text-slate-400">th</span></div>
                  <div className="text-xs text-slate-500 mt-0.5">{p.label}</div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mb-2">Cohort distribution</p>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart data={percentiles.distribution.bins.map((b, i) => ({ bin: b, count: percentiles.distribution.counts[i] }))}>
                <XAxis dataKey="bin" tick={{ fontSize: 9, fill: "#94a3b8" }} />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {percentiles.distribution.bins.map((b, i) => (
                    <Cell key={i} fill={b === percentiles.distribution.learnerBin ? "#2563eb" : "#e2e8f0"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-center text-slate-400 mt-1">▲ = you · {percentiles.overall.totalLearners} learners in cohort</p>
          </div>
        )}
      </div>

      {/* Focus Areas */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Top 3 Focus Areas</h2>
        <div className="space-y-3">
          {dashboard.focusAreas.map((area, i) => (
            <div key={area.dimension} className="flex items-start gap-4 p-3 rounded-lg border border-slate-100 bg-slate-50">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-slate-900 text-sm">{area.dimension}</span>
                  <span className="text-xs text-slate-500">{area.score}/{area.maxScore}</span>
                </div>
                <p className="text-xs text-slate-600 mb-1.5">{area.action}</p>
                {area.excerpt && (
                  <p className="text-xs text-slate-400 italic line-clamp-2">&ldquo;{area.excerpt}&rdquo;</p>
                )}
              </div>
              <button
                onClick={() => {
                  const drill = dashboard.drills.find((d) => d.id.toLowerCase().includes(area.dimension.split(" ")[0].toLowerCase())) ?? dashboard.drills[i];
                  if (drill) openDrill(drill);
                }}
                className="flex-shrink-0 text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
              >
                Practice Drill
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Highlight Reel + Drills */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Highlight Reel</h2>
          <div className="space-y-2">
            {dashboard.highlightReel.mostImproved && (
              <div className="flex items-start gap-2">
                <span>⭐</span>
                <div>
                  <p className="text-xs font-medium text-slate-800">Most improved: {dashboard.highlightReel.mostImproved.dimension}</p>
                  <p className="text-xs text-slate-500">+{dashboard.highlightReel.mostImproved.delta} points from Draft 0</p>
                </div>
              </div>
            )}
            {dashboard.highlightReel.bestRevision && (
              <div className="flex items-start gap-2">
                <span>⭐</span>
                <div>
                  <p className="text-xs font-medium text-slate-800">Best revision: Draft {dashboard.highlightReel.bestRevision.fromDraft} → {dashboard.highlightReel.bestRevision.toDraft}</p>
                  <p className="text-xs text-slate-500 line-clamp-2">{dashboard.highlightReel.bestRevision.excerpt}</p>
                </div>
              </div>
            )}
            {dashboard.highlightReel.mostHelpfulPromptType && (
              <div className="flex items-start gap-2">
                <span>⭐</span>
                <p className="text-xs font-medium text-slate-800">Most helpful AI type: <span className="text-blue-600">{dashboard.highlightReel.mostHelpfulPromptType}</span></p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Practice Drills</h2>
          <div className="space-y-2">
            {dashboard.drills.map((drill) => (
              <button
                key={drill.id}
                onClick={() => openDrill(drill)}
                className="w-full text-left flex items-center gap-3 p-2.5 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <span className="text-lg">🎯</span>
                <div>
                  <p className="text-xs font-medium text-slate-800">{drill.title}</p>
                  <p className="text-xs text-slate-400 line-clamp-1">{drill.prompt.substring(0, 60)}...</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
