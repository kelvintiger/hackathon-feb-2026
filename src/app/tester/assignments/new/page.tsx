"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { RubricDimension } from "@/types";

const RUBRIC_TEMPLATES: Record<string, RubricDimension[]> = {
  WRITING: [
    { dimension: "Thesis & Argument", description: "Clear, debatable thesis with logical argument structure", maxPoints: 5 },
    { dimension: "Evidence & Support", description: "Relevant evidence from credible sources, properly integrated", maxPoints: 5 },
    { dimension: "Organization", description: "Logical flow, effective transitions, strong paragraph structure", maxPoints: 5 },
    { dimension: "Style & Voice", description: "Appropriate academic tone, varied sentence structure, word choice", maxPoints: 5 },
  ],
  CODING: [
    { dimension: "Correctness", description: "All functions produce correct output for standard and edge cases", maxPoints: 5 },
    { dimension: "Code Quality", description: "Clean, readable code with appropriate naming and structure", maxPoints: 5 },
    { dimension: "Edge Cases", description: "Handles empty arrays, null values, nested structures", maxPoints: 5 },
    { dimension: "Testing", description: "Thoughtful test cases that cover normal and boundary conditions", maxPoints: 5 },
  ],
  DOC: [
    { dimension: "Executive Summary", description: "Clear, concise summary of key findings and recommendation", maxPoints: 5 },
    { dimension: "Analysis Quality", description: "Depth of analysis, use of data, logical reasoning", maxPoints: 5 },
    { dimension: "Recommendations", description: "Actionable, specific recommendations with rationale", maxPoints: 5 },
    { dimension: "Presentation", description: "Professional format, clear structure, appropriate length", maxPoints: 5 },
  ],
};

export default function NewAssignmentPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "WRITING" as "WRITING" | "CODING" | "DOC",
    constraints: "",
    aiMode: "COACH" as "COACH" | "ASSIST" | "OPEN",
    outputWeight: 60,
    effortWeight: 40,
  });
  const [rubric, setRubric] = useState<RubricDimension[]>(RUBRIC_TEMPLATES.WRITING);
  const [saving, setSaving] = useState(false);

  function handleTypeChange(type: "WRITING" | "CODING" | "DOC") {
    setForm((f) => ({ ...f, type }));
    setRubric(RUBRIC_TEMPLATES[type]);
  }

  function handleWeightChange(field: "outputWeight" | "effortWeight", value: number) {
    const other = 100 - value;
    setForm((f) => ({
      ...f,
      [field]: value,
      [field === "outputWeight" ? "effortWeight" : "outputWeight"]: other,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const userId = localStorage.getItem("userId") ?? "tester-1";
    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ ...form, rubric }),
      });
      if (res.ok) router.push("/tester/assignments");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Create Assignment</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="AP Writing: Should AI be used in classrooms?"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Assignment Type</label>
          <div className="flex gap-2">
            {(["WRITING", "CODING", "DOC"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleTypeChange(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${form.type === t ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-300 hover:border-blue-300"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Describe the task and what learners should submit..."
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        {/* Constraints */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Constraints (optional)</label>
          <input
            value={form.constraints}
            onChange={(e) => setForm((f) => ({ ...f, constraints: e.target.value }))}
            placeholder="e.g. 500 words minimum, at least 2 sources"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Rubric */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Rubric</label>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            {rubric.map((r, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 last:border-0 bg-white">
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{r.dimension}</p>
                  <p className="text-xs text-slate-500">{r.description}</p>
                </div>
                <span className="text-sm font-medium text-slate-700 bg-slate-100 px-2 py-1 rounded">{r.maxPoints} pts</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Mode */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">AI Mode</label>
          <div className="flex gap-2">
            {(["COACH", "ASSIST", "OPEN"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setForm((f) => ({ ...f, aiMode: m }))}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${form.aiMode === m ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-700 border-slate-300 hover:border-blue-300"}`}
              >
                {m}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-1.5">
            {form.aiMode === "COACH" && "AI gives guidance but doesn't write content for the learner"}
            {form.aiMode === "ASSIST" && "AI can help more directly with content"}
            {form.aiMode === "OPEN" && "No restrictions on AI use"}
          </p>
        </div>

        {/* Weights */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">Score Weights</label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-600">Output Quality</span>
                <span className="font-medium text-blue-600">{form.outputWeight}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                step={10}
                value={form.outputWeight}
                onChange={(e) => handleWeightChange("outputWeight", Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-slate-600">Effort / Process</span>
                <span className="font-medium text-green-600">{form.effortWeight}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                step={10}
                value={form.effortWeight}
                onChange={(e) => handleWeightChange("effortWeight", Number(e.target.value))}
                className="w-full accent-green-600"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 border border-slate-300 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {saving ? "Creating..." : "Create Assignment"}
          </button>
        </div>
      </form>
    </div>
  );
}
