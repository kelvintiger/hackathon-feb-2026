"use client";

import { useState } from "react";
import { Play, CheckCircle, XCircle } from "lucide-react";
import { WritingEditor } from "./WritingEditor";
import { CodeEditor } from "./CodeEditor";
import { Button } from "@/components/ui/button";

const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "c", label: "C" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "sql", label: "SQL" },
];

interface TestResult {
  test: string;
  passed: boolean;
}

interface EditorSectionProps {
  sessionType: string;
  displayContent: string;
  isReadOnly: boolean;
  selectedDraftVersion: number | null;
  language: string;
  onLanguageChange: (lang: string) => void;
  onChange: (content: string) => void;
  onSelectionChange: (selection: string) => void;
  onExitReadOnly: () => void;
}

export function EditorSection({
  sessionType,
  displayContent,
  isReadOnly,
  selectedDraftVersion,
  language,
  onLanguageChange,
  onChange,
  onSelectionChange,
  onExitReadOnly,
}: EditorSectionProps) {
  const [testCode, setTestCode] = useState(
    "// Write test assertions here\nconsole.assert(typeof solution === 'function', 'solution is a function');"
  );
  const [testResults, setTestResults] = useState<TestResult[] | null>(null);
  const [testError, setTestError] = useState<string | null>(null);
  const [testOutput, setTestOutput] = useState<string>("");
  const [running, setRunning] = useState(false);
  const [showTests, setShowTests] = useState(false);

  async function runTests() {
    setRunning(true);
    setTestResults(null);
    setTestError(null);
    setTestOutput("");
    try {
      const res = await fetch("/api/code/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: displayContent, testCode, language }),
      });
      const data = await res.json();
      setTestResults(data.results ?? []);
      setTestError(data.error ?? null);
      setTestOutput(data.output ?? "");
    } catch {
      setTestError("Failed to connect to test runner.");
    } finally {
      setRunning(false);
    }
  }

  const allPassed = testResults !== null && testResults.length > 0 && testResults.every((r) => r.passed);
  const anyFailed = testResults !== null && testResults.some((r) => !r.passed);

  return (
    <div className="flex-1 flex flex-col border-r border-slate-200 overflow-hidden">
      {/* Read-only banner */}
      {isReadOnly && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between shrink-0">
          <span className="text-xs text-amber-700 font-medium">
            Viewing Draft {selectedDraftVersion} (read-only)
          </span>
          <button onClick={onExitReadOnly} className="text-xs text-amber-600 hover:text-amber-700 underline">
            Return to editing
          </button>
        </div>
      )}

      {/* Coding toolbar */}
      {sessionType === "CODING" && (
        <div className="flex items-center gap-3 px-4 py-2 border-b border-slate-200 bg-slate-50 shrink-0">
          <label htmlFor="lang-select" className="text-xs font-medium text-slate-500">
            Language:
          </label>
          <select
            id="lang-select"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="text-xs border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setShowTests((s) => !s)}
              className="text-xs text-slate-500 hover:text-slate-700 underline"
            >
              {showTests ? "Hide tests" : "Show tests"}
            </button>
            <Button
              size="sm"
              onClick={runTests}
              disabled={running || isReadOnly}
              className="bg-green-600 hover:bg-green-700 text-xs h-7 px-3 flex items-center gap-1"
            >
              <Play className="h-3 w-3" />
              {running ? "Running..." : "Run Tests"}
            </Button>
          </div>
        </div>
      )}

      {/* Main editor area */}
      <div className={`flex-1 flex flex-col overflow-hidden ${sessionType === "CODING" && showTests ? "min-h-0" : ""}`}>
        <div className={`${sessionType === "CODING" && showTests ? "flex-1" : "h-full"} p-4`}>
          {sessionType === "CODING" ? (
            <CodeEditor
              code={displayContent}
              onChange={onChange}
              onSelectionChange={onSelectionChange}
              readOnly={isReadOnly}
              language={language}
            />
          ) : (
            <WritingEditor
              content={displayContent}
              onChange={onChange}
              onSelectionChange={onSelectionChange}
              readOnly={isReadOnly}
            />
          )}
        </div>

        {/* Test panel — only for CODING */}
        {sessionType === "CODING" && showTests && (
          <div className="border-t border-slate-200 flex flex-col" style={{ maxHeight: "280px" }}>
            <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200">
              <span className="text-xs font-semibold text-slate-600">Test Cases</span>
              {testResults !== null && (
                <span className={`text-xs font-medium ${allPassed ? "text-green-600" : "text-red-600"}`}>
                  {testResults.filter((r) => r.passed).length}/{testResults.length} passing
                </span>
              )}
            </div>
            <div className="flex overflow-hidden flex-1">
              {/* Test code input */}
              <div className="flex-1 border-r border-slate-200 flex flex-col">
                <p className="text-xs text-slate-400 px-3 py-1 border-b border-slate-100">
                  Test code (use <code className="bg-slate-100 px-1 rounded">console.assert</code>)
                </p>
                <textarea
                  value={testCode}
                  onChange={(e) => setTestCode(e.target.value)}
                  className="flex-1 resize-none text-xs font-mono text-slate-700 p-3 bg-white outline-none"
                  spellCheck={false}
                />
              </div>
              {/* Results */}
              <div className="w-56 flex flex-col bg-slate-50 overflow-auto">
                {testResults === null && !testError ? (
                  <p className="text-xs text-slate-400 p-3">Run tests to see results</p>
                ) : (
                  <div className="p-3 space-y-2">
                    {testResults?.map((r, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        {r.passed ? (
                          <CheckCircle className="h-3.5 w-3.5 text-green-500 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />
                        )}
                        <span className="text-xs text-slate-700 break-all">{r.test}</span>
                      </div>
                    ))}
                    {testError && (
                      <div className="text-xs text-red-600 bg-red-50 rounded p-2 font-mono break-all">
                        {testError}
                      </div>
                    )}
                    {testOutput && (
                      <div className="text-xs text-slate-500 font-mono mt-2 border-t border-slate-200 pt-2 break-all">
                        {testOutput}
                      </div>
                    )}
                    {anyFailed === false && testResults !== null && testResults.length === 0 && !testError && (
                      <p className="text-xs text-slate-400">No assertions found.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
