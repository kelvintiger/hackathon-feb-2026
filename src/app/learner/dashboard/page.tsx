"use client";

import { useEffect, useState } from "react";
import type { DashboardData, PercentileData } from "@/types";
import { SkillMap } from "@/components/dashboard/SkillMap";
import { PercentileCard } from "@/components/dashboard/PercentileCard";
import { FocusAreas } from "@/components/dashboard/FocusAreas";
import { DrillCards } from "@/components/dashboard/DrillCards";
import { HighlightReel } from "@/components/dashboard/HighlightReel";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";

const DEMO_ASSIGNMENT_ID = "assignment-1";

function DashboardSkeleton() {
  return (
    <div className="p-6 w-full max-w-6xl mx-auto space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-48 bg-slate-200 rounded" />
        <div className="h-4 w-64 bg-slate-100 rounded" />
      </div>
      {/* Skill map + percentile row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="h-72 bg-slate-100 rounded-xl border border-slate-200" />
        <div className="h-72 bg-slate-100 rounded-xl border border-slate-200" />
      </div>
      {/* Focus areas */}
      <div className="h-48 bg-slate-100 rounded-xl border border-slate-200" />
      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="h-40 bg-slate-100 rounded-xl border border-slate-200" />
        <div className="h-40 bg-slate-100 rounded-xl border border-slate-200" />
      </div>
    </div>
  );
}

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

  if (loading) return <DashboardSkeleton />;
  if (!dashboard) return (
    <div className="p-6 text-center py-16">
      <p className="font-medium text-red-600">Failed to load dashboard</p>
      <p className="text-sm text-slate-400 mt-1">Please refresh the page.</p>
    </div>
  );

  function openDrill(prompt: string) {
    alert(`Practice drill:\n\n${prompt}`);
  }

  return (
    <div className="p-6 w-full max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your skill map and improvement plan</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ErrorBoundary>
          <SkillMap skillMap={dashboard.skillMap} />
        </ErrorBoundary>
        <ErrorBoundary>
          {percentiles && <PercentileCard percentiles={percentiles} />}
        </ErrorBoundary>
      </div>

      <ErrorBoundary>
        <FocusAreas
          focusAreas={dashboard.focusAreas}
          drills={dashboard.drills}
          onDrill={openDrill}
        />
      </ErrorBoundary>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ErrorBoundary>
          <HighlightReel highlights={dashboard.highlightReel} />
        </ErrorBoundary>
        <ErrorBoundary>
          <DrillCards drills={dashboard.drills} onDrill={openDrill} />
        </ErrorBoundary>
      </div>
    </div>
  );
}
