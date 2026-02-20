"use client";

import { useRef, useState } from "react";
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
import RubricGridEditor from "@/components/scoring/RubricGridEditor";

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

const DEMO_RUBRIC: RubricDimension[] = [
  {
    dimension: "Correctness",
    description: "Solution produces correct output for all inputs",
    maxPoints: 10,
    levels: [
      { score: 0, label: "Failing", description: "Code does not run or produces wrong output for most inputs. No sliding window or two-pointer logic attempted." },
      { score: 3, label: "Poor", description: "Partial brute-force solution that works on simple cases but fails on edge cases. No character tracking with set or dict." },
      { score: 5, label: "Fair", description: "Sliding window attempted but logic errors remain—e.g., window does not shrink correctly or seen-set is not updated on removal." },
      { score: 8, label: "Good", description: "Correct sliding window with two pointers and set/dict tracking seen characters. Returns max of right - left + 1. Passes standard cases but may miss one edge case." },
      { score: 10, label: "Excellent", description: "Fully correct sliding window: left and right pointers, set/dict for seen characters, returns max(right - left + 1). Passes all cases including empty string, all repeating, and all unique." },
    ],
  },
  {
    dimension: "Time & Space Complexity",
    description: "Efficiency of the algorithm used",
    maxPoints: 10,
    levels: [
      { score: 0, label: "Failing", description: "No analysis provided or solution is O(n³) or worse (e.g., checking every substring with nested loops and inner uniqueness check)." },
      { score: 3, label: "Poor", description: "O(n²) brute-force approach: iterates all substrings and checks uniqueness. No awareness of sliding window optimization." },
      { score: 5, label: "Fair", description: "Attempts O(n) sliding window but implementation has redundant passes or unnecessary data structure overhead." },
      { score: 8, label: "Good", description: "O(n) sliding window correctly implemented. Space is O(min(n, m)) using a hash set, but complexity analysis is informal or incomplete." },
      { score: 10, label: "Excellent", description: "O(n) sliding window with clear complexity analysis. Space O(min(n, m)) with hash set. Explains why each element is visited at most twice." },
    ],
  },
  {
    dimension: "Code Quality",
    description: "Readability, naming, and use of language idioms",
    maxPoints: 10,
    levels: [
      { score: 0, label: "Failing", description: "Code is unreadable: single-letter variables everywhere, no structure, copy-pasted blocks." },
      { score: 3, label: "Poor", description: "Variable names are vague (e.g., i, j, s). Logic is hard to follow. No comments or docstrings." },
      { score: 5, label: "Fair", description: "Reasonable structure but inconsistent naming. Mix of Python idioms and non-idiomatic patterns." },
      { score: 8, label: "Good", description: "Clean naming (left, right, seen or char_set). Uses Pythonic constructs like sets and while loops. Minor style issues." },
      { score: 10, label: "Excellent", description: "Excellent naming (left, right, seen). Proper Python idioms: set operations, clean while/for loop, concise max update. Well-structured and easy to read." },
    ],
  },
  {
    dimension: "Edge Cases & Testing",
    description: "Coverage of boundary conditions and test cases",
    maxPoints: 10,
    levels: [
      { score: 0, label: "Failing", description: "No test cases provided." },
      { score: 3, label: "Poor", description: "Only 1-2 basic tests (e.g., 'abcabcbb' → 3). No edge cases considered." },
      { score: 5, label: "Fair", description: "3 test cases but missing key edges. For example, tests 'abcabcbb' and 'pwwkew' but not empty string or single character." },
      { score: 8, label: "Good", description: "Covers main cases: 'abcabcbb' → 3, 'bbbbb' → 1, 'pwwkew' → 3, and at least one of empty string or single char." },
      { score: 10, label: "Excellent", description: "Comprehensive tests: empty string → 0, single char 'a' → 1, all repeating 'bbbbb' → 1, all unique 'abcdef' → 6, mixed 'abcabcbb' → 3 and 'pwwkew' → 3. Uses assert statements." },
    ],
  },
];

const DEMO_FORM = {
  title: "Longest Substring Without Repeating Characters",
  type: "CODING" as const,
  aiMode: "COACH" as const,
  description: `Given a string s, find the length of the longest substring without repeating characters.

Example 1:
  Input: s = "abcabcbb"
  Output: 3
  Explanation: The answer is "abc", with the length of 3.

Example 2:
  Input: s = "bbbbb"
  Output: 1
  Explanation: The answer is "b", with the length of 1.

Example 3:
  Input: s = "pwwkew"
  Output: 3
  Explanation: The answer is "wke", with the length of 3.
  Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.

Constraints:
  0 <= s.length <= 5 * 10^4
  s consists of English letters, digits, symbols and spaces.`,
  constraints: "Solution must be in Python. Time complexity must be O(n) or better. Include at least 3 test cases.",
  dueDate: "",
  outputWeight: 60,
  effortWeight: 40,
};

const AI_MODE_DESCRIPTIONS: Record<string, string> = {
  COACH: "AI gives guidance but doesn't write content for the learner",
  ASSIST: "AI can help more directly with content",
  OPEN: "No restrictions on AI use",
};

export default function NewAssignmentPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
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
  const [rubricEdited, setRubricEdited] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleRubricChange(next: RubricDimension[]) {
    setRubric(next);
    setRubricEdited(true);
  }

  function handleTypeChange(type: "WRITING" | "CODING" | "DOC") {
    if (
      rubricEdited &&
      !confirm("Changing the assignment type will reset the rubric. Continue?")
    ) {
      return;
    }
    setForm((f) => ({ ...f, type }));
    setRubric(RUBRIC_TEMPLATES[type]);
    setRubricEdited(false);
  }

  function handleWeightChange(field: "outputWeight" | "effortWeight", value: number) {
    const other = 100 - value;
    setForm((f) => ({
      ...f,
      [field]: value,
      [field === "outputWeight" ? "effortWeight" : "outputWeight"]: other,
    }));
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    // Ignore the file contents — just fill demo data
    setForm(DEMO_FORM);
    setRubric(DEMO_RUBRIC);
    setRubricEdited(true);
    // Reset so the same file can be re-selected
    e.target.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const emptyDimension = rubric.find((r) => !r.dimension.trim());
    if (emptyDimension) {
      alert("All rubric criteria must have a name.");
      return;
    }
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

          <RubricGridEditor rubric={rubric} onChange={handleRubricChange} />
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
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt"
                className="hidden"
                onChange={handleFileUpload}
              />
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full">
                Upload Specification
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
