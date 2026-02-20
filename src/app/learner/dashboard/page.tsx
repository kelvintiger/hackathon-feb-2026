"use client";

import { useEffect, useState } from "react";
import type { DashboardData, PercentileData } from "@/types";
import { SkillMap } from "@/components/dashboard/SkillMap";
import { PercentileCard } from "@/components/dashboard/PercentileCard";
import { FocusAreas } from "@/components/dashboard/FocusAreas";
import { DrillCards } from "@/components/dashboard/DrillCards";
import { HighlightReel } from "@/components/dashboard/HighlightReel";

const DEMO_ASSIGNMENT_ID = "assignment-1";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [percentiles, setPercentiles] = useState<PercentileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem("userId") ?? "learner-1";
    Promise.all([
      fetch("/api/learner/dashboard", { headers: { "x-user-id": userId } }).then((r) => r.json()),
      fetch(`/api/learner/percentiles/${DEMO_ASSIGNMENT_ID}`, { headers: { "x-user-id": userId } }).then((r) => r.json()),
    ]).then(([d, p]) => { setDashboard(d); setPercentiles(p); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 text-slate-400 animate-pulse">Loading dashboard...</div>;
  if (!dashboard) return <div className="p-6 text-red-500">Failed to load dashboard</div>;

  function openDrill(prompt: string) {
    alert(`Practice drill:\n\n${prompt}`);
  }

  return (
    <div className="p-6 max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your skill map and improvement plan</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <SkillMap skillMap={dashboard.skillMap} />
        {percentiles && <PercentileCard percentiles={percentiles} />}
      </div>

      <FocusAreas
        focusAreas={dashboard.focusAreas}
        drills={dashboard.drills}
        onDrill={openDrill}
      />

      <div className="grid grid-cols-2 gap-6">
        <HighlightReel highlights={dashboard.highlightReel} />
        <DrillCards drills={dashboard.drills} onDrill={openDrill} />
      </div>
    </div>
  );
}
