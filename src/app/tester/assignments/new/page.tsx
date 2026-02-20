"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { RubricDimension } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

const AI_MODE_DESCRIPTIONS: Record<string, string> = {
  COACH: "AI gives guidance but doesn't write content for the learner",
  ASSIST: "AI can help more directly with content",
  OPEN: "No restrictions on AI use",
};

export default function NewAssignmentPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "WRITING" as "WRITING" | "CODING" | "DOC",
    aiMode: "COACH" as "COACH" | "ASSIST" | "OPEN",
    constraints: "",
    dueDate: "",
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
        body: JSON.stringify({ ...form, dueDate: form.dueDate || undefined, rubric }),
      });
      if (res.ok) router.push("/tester/assignments");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 w-full max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Create Assignment</h1>
        <p className="text-slate-500 text-sm mt-1">Configure prompt, rubric, and scoring weights for learners.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Basic Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="AP Writing: Should AI be used in classrooms?"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="type">Assignment Type</Label>
                  <Select value={form.type} onValueChange={(v) => handleTypeChange(v as "WRITING" | "CODING" | "DOC")}>
                    <SelectTrigger id="type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WRITING">Writing</SelectItem>
                      <SelectItem value="CODING">Coding</SelectItem>
                      <SelectItem value="DOC">Document</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Due Date <span className="text-slate-400 font-normal">(optional)</span></label>
                  <input
                    type="datetime-local"
                    value={form.dueDate}
                    onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Describe the task and what learners should submit..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="constraints">Constraints <span className="text-slate-400 font-normal">(optional)</span></Label>
                <Input
                  id="constraints"
                  value={form.constraints}
                  onChange={(e) => setForm((f) => ({ ...f, constraints: e.target.value }))}
                  placeholder="e.g. 500 words minimum, at least 2 sources"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Rubric</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {rubric.map((r, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3 border-b border-slate-100 last:border-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">{r.dimension}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{r.description}</p>
                  </div>
                  <span className="text-sm font-medium text-slate-600 bg-slate-100 px-2 py-1 rounded shrink-0">
                    {r.maxPoints} pts
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 lg:sticky lg:top-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">AI Mode</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Select value={form.aiMode} onValueChange={(v) => setForm((f) => ({ ...f, aiMode: v as "COACH" | "ASSIST" | "OPEN" }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="COACH">Coach — guides without writing for the learner</SelectItem>
                  <SelectItem value="ASSIST">Assist — can help more directly with content</SelectItem>
                  <SelectItem value="OPEN">Open — no restrictions on AI use</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-slate-400">{AI_MODE_DESCRIPTIONS[form.aiMode]}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Score Weights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label>Output Quality</Label>
                  <span className="font-semibold text-blue-600">{form.outputWeight}%</span>
                </div>
                <Slider
                  min={10}
                  max={90}
                  step={10}
                  value={[form.outputWeight]}
                  onValueChange={([v]) => handleWeightChange("outputWeight", v)}
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <Label>Effort / Process</Label>
                  <span className="font-semibold text-green-600">{form.effortWeight}%</span>
                </div>
                <Slider
                  min={10}
                  max={90}
                  step={10}
                  value={[form.effortWeight]}
                  onValueChange={([v]) => handleWeightChange("effortWeight", v)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-3">
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? "Creating..." : "Create Assignment"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()} className="w-full">
                Cancel
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
