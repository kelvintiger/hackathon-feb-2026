"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Code2, BarChart3, Users } from "lucide-react";

const DEMO_USERS = [
  {
    id: "tester-1",
    name: "Prof. Martinez",
    role: "TESTER" as const,
    description: "Create assignments, review submissions, set final scores",
    initials: "PM",
    color: "bg-violet-600",
  },
  {
    id: "learner-1",
    name: "Alice Chen",
    role: "LEARNER" as const,
    description: "Writing track · 3 assignments in progress",
    initials: "AC",
    color: "bg-blue-600",
  },
  {
    id: "learner-2",
    name: "Bob Kim",
    role: "LEARNER" as const,
    description: "Coding track · 2 assignments in progress",
    initials: "BK",
    color: "bg-emerald-600",
  },
  {
    id: "learner-3",
    name: "Carol Davis",
    role: "LEARNER" as const,
    description: "Writing track · 2 assignments in progress",
    initials: "CD",
    color: "bg-amber-600",
  },
];

const FEATURES = [
  {
    icon: BookOpen,
    title: "Writing Workspace",
    description: "Rich editor with draft checkpoints and version history",
  },
  {
    icon: Code2,
    title: "AI Coach",
    description: "Context-aware coaching linked to your current work",
  },
  {
    icon: BarChart3,
    title: "Transparent Scoring",
    description: "Rubric deltas, prompt traces, and revision receipts",
  },
  {
    icon: Users,
    title: "Cohort Insights",
    description: "Private percentiles and personalized focus areas",
  },
];

export default function LandingPage() {
  const router = useRouter();

  function selectUser(user: (typeof DEMO_USERS)[0]) {
    localStorage.setItem("userId", user.id);
    localStorage.setItem("userName", user.name);
    localStorage.setItem("userRole", user.role);
    if (user.role === "TESTER") {
      router.push("/tester/assignments");
    } else {
      router.push("/learner/assignments");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8">
      <div className="max-w-3xl w-full space-y-12">
        {/* Logo + tagline */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
              <span className="text-white font-bold text-xl">K</span>
            </div>
            <h1 className="text-5xl font-bold text-white tracking-tight">Knowl</h1>
          </div>
          <p className="text-xl text-slate-400 font-medium">Skill is process + output</p>
          <p className="text-sm text-slate-500 max-w-lg mx-auto">
            AI-powered work IDE and evaluation layer — measures both output quality and learning effort
          </p>
        </div>

        {/* Feature pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center"
            >
              <Icon className="h-6 w-6 text-blue-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="text-sm text-slate-400 mt-1 leading-snug">{description}</p>
            </div>
          ))}
        </div>

        {/* Demo account picker */}
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-slate-400 text-sm uppercase tracking-wider font-semibold">
              Demo Accounts — Click to Sign In
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_USERS.map((user) => (
              <Card
                key={user.id}
                className="bg-slate-900 border-slate-800 hover:border-blue-500/60 hover:bg-slate-800 transition-all cursor-pointer group"
                onClick={() => selectUser(user)}
              >
                <CardContent className="flex items-center gap-4 p-5">
                  <div
                    className={`w-12 h-12 rounded-full ${user.color} flex items-center justify-center text-base font-bold text-white flex-shrink-0`}
                  >
                    {user.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-white text-base">{user.name}</p>
                      <Badge
                        variant={user.role === "TESTER" ? "default" : "secondary"}
                        className="text-xs py-0"
                      >
                        {user.role === "TESTER" ? "Tester" : "Learner"}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-400 mt-0.5 truncate">{user.description}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-slate-400 group-hover:text-blue-400 flex-shrink-0 px-2"
                    tabIndex={-1}
                  >
                    →
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <p className="text-center text-slate-700 text-xs">
          UMich AI Hackathon 2026 · Hackathon demo — no authentication required
        </p>
      </div>
    </div>
  );
}
