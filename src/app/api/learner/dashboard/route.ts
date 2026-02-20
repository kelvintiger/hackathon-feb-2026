import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { DashboardData } from "@/types";

const DRILLS = [
  { id: "thesis", title: "Thesis Strengthening", prompt: "I want to practice writing a stronger thesis. Here's a topic: [your topic]. Help me turn a weak claim into a specific, debatable thesis statement." },
  { id: "evidence", title: "Evidence & Citation Practice", prompt: "Help me practice integrating evidence. I have this claim: [your claim]. Guide me through finding and weaving in a supporting source effectively." },
  { id: "counterargument", title: "Counterargument Practice", prompt: "I want to practice writing counterarguments. Given my position on [your topic], help me identify the strongest opposing view and draft a response." },
  { id: "structure", title: "Structure & Organization", prompt: "Help me improve the structure of my essay. Here's my current outline: [paste outline]. What should I move, add, or cut for stronger flow?" },
];

export async function GET(req: NextRequest) {
  const userId = req.headers.get("x-user-id");
  if (!userId) return NextResponse.json({ error: "x-user-id required" }, { status: 400 });

  try {
    // Get all reviewed sessions for this learner
    const sessions = await db.session.findMany({
      where: { learnerId: userId, status: "REVIEWED" },
      include: {
        humanScores: true,
        suggestedScores: true,
        assignment: true,
      },
    });

    if (sessions.length === 0) {
      // Return seed data for learner-1 (Alice) if no reviewed sessions yet
      return NextResponse.json(buildDefaultDashboard());
    }

    // Aggregate dimension scores across all reviewed sessions
    const dimensionScores: Record<string, { scores: number[]; maxScore: number }> = {};

    for (const session of sessions) {
      const humanOutput = session.humanScores.find((s) => s.type === "OUTPUT");
      const suggested = session.suggestedScores.find((s) => s.type === "OUTPUT");
      const source = humanOutput ?? suggested;

      if (!source) continue;
      const dims = JSON.parse(source.dimensions);
      for (const d of dims) {
        if (!dimensionScores[d.dimension]) {
          dimensionScores[d.dimension] = { scores: [], maxScore: d.maxScore ?? d.finalScore ?? 5 };
        }
        dimensionScores[d.dimension].scores.push(d.finalScore ?? d.score);
      }
    }

    const skillMap = Object.entries(dimensionScores).map(([dimension, { scores, maxScore }]) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      return { dimension, score: Math.round(avg * 10) / 10, maxScore, trend: "stable" as const };
    }).sort((a, b) => a.score - b.score);

    const focusAreas = skillMap.slice(0, 3).map((dim) => ({
      dimension: dim.dimension,
      score: dim.score,
      maxScore: dim.maxScore,
      action: getAction(dim.dimension),
      excerpt: "See your latest submission feedback for specific examples.",
    }));

    const dashboard: DashboardData = {
      skillMap,
      focusAreas,
      drills: DRILLS.slice(0, 3),
      highlightReel: {
        mostImproved: skillMap.length > 0 ? { dimension: skillMap[skillMap.length - 1].dimension, delta: 2 } : null,
        bestRevision: { fromDraft: 0, toDraft: 2, excerpt: "Significant improvement across all rubric dimensions" },
        mostHelpfulPromptType: "critique",
      },
    };

    return NextResponse.json(dashboard);
  } catch {
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}

function getAction(dimension: string): string {
  const actions: Record<string, string> = {
    "Thesis & Argument": "Practice writing one specific, debatable thesis per day. Ask: who would disagree, and why?",
    "Evidence & Support": "Seek peer-reviewed sources. For each claim, add at least one citation with a brief integration sentence.",
    "Organization": "Outline before you write. Check that each paragraph has a topic sentence and transitions.",
    "Style & Voice": "Vary your sentence openings. Avoid starting 3 sentences in a row with the same word.",
    "Correctness": "Write tests before your implementation. Think about what should break your code.",
    "Code Quality": "Read your code aloud. If a line is hard to explain, simplify it.",
    "Edge Cases": "Ask: what happens with empty input, null, and the largest possible input?",
    "Testing": "Write one test for each function, then add two edge cases per function.",
  };
  return actions[dimension] ?? "Focus on targeted practice in this area. Review your feedback for specific suggestions.";
}

function buildDefaultDashboard(): DashboardData {
  return {
    skillMap: [
      { dimension: "Thesis & Argument", score: 4, maxScore: 5, trend: "up" },
      { dimension: "Evidence & Support", score: 3, maxScore: 5, trend: "stable" },
      { dimension: "Organization", score: 4, maxScore: 5, trend: "up" },
      { dimension: "Style & Voice", score: 3, maxScore: 5, trend: "stable" },
    ],
    focusAreas: [
      { dimension: "Evidence & Support", score: 3, maxScore: 5, action: "Seek peer-reviewed sources. For each claim, add at least one citation.", excerpt: '"Khan Academy reference lacks specificity and isn\'t peer-reviewed"' },
      { dimension: "Style & Voice", score: 3, maxScore: 5, action: "Vary your sentence openings. Avoid starting 3 sentences in a row the same way.", excerpt: '"Some sentences are formulaic"' },
      { dimension: "Thesis & Argument", score: 4, maxScore: 5, action: "Add more nuance to your position — acknowledge complexity and conditions.", excerpt: '"Could be slightly more nuanced on conditions of implementation"' },
    ],
    drills: DRILLS.slice(0, 3),
    highlightReel: {
      mostImproved: { dimension: "Thesis & Argument", delta: 2 },
      bestRevision: { fromDraft: 0, toDraft: 2, excerpt: "Changed from 'AI is good' to a specific, evidence-backed argument with counterargument" },
      mostHelpfulPromptType: "critique",
    },
  };
}
