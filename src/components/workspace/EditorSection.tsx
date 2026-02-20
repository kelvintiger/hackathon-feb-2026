"use client";

import dynamic from "next/dynamic";
import { WritingEditor } from "./WritingEditor";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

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

interface EditorSectionProps {
  sessionType: string;
  displayContent: string;
  isReadOnly: boolean;
  selectedDraftVersion: number | null;
  language: string;
  onLanguageChange: (lang: string) => void;
  onChange: (content: string) => void;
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
  onExitReadOnly,
}: EditorSectionProps) {
  return (
    <div className="flex-1 flex flex-col border-r border-slate-200">
      {isReadOnly && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between">
          <span className="text-xs text-amber-700 font-medium">
            Viewing Draft {selectedDraftVersion} (read-only)
          </span>
          <button onClick={onExitReadOnly} className="text-xs text-amber-600 hover:text-amber-700">
            Return to editing
          </button>
        </div>
      )}
      <div className="flex-1 flex flex-col">
        {sessionType === "CODING" && (
          <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-200 bg-slate-50">
            <label htmlFor="lang-select" className="text-xs font-medium text-slate-500">Language:</label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="text-xs border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
        )}
        <div className="flex-1 p-4">
          {sessionType === "CODING" ? (
            <MonacoEditor
              height="100%"
              language={language}
              theme="vs-light"
              value={displayContent}
              onChange={(v) => !isReadOnly && onChange(v ?? "")}
              options={{ readOnly: isReadOnly, minimap: { enabled: false }, fontSize: 13, lineNumbers: "on", wordWrap: "on", scrollBeyondLastLine: false }}
            />
          ) : (
            <WritingEditor content={displayContent} onChange={onChange} readOnly={isReadOnly} />
          )}
        </div>
      </div>
    </div>
  );
}
