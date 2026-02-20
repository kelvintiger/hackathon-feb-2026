"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { formatShortTime } from "@/lib/utils";
import type { DraftSummary, AiInteractionSummary, RubricDimension } from "@/types";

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

const GUIDED_PROMPTS: { label: string; promptType: string; prompt: string }[] = [
  { label: "Critique", promptType: "critique", prompt: "Please critique my work so far. What's weak and what needs to be stronger?" },
  { label: "Find Gaps", promptType: "find_gaps", prompt: "What's missing from my work? What arguments or sections should I add?" },
  { label: "Improve Structure", promptType: "improve_structure", prompt: "How should I reorganize this for better flow and structure?" },
  { label: "Explain", promptType: "explain", prompt: "Can you explain the key concept I should be demonstrating here?" },
];

interface SessionData {
  id: string;
  assignment: { title: string; type: string; aiMode: string; rubric: RubricDimension[]; outputWeight: number; effortWeight: number };
  status: string;
  drafts: DraftSummary[];
  aiInteractions: AiInteractionSummary[];
}

export default function WorkspacePage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [content, setContent] = useState("");
  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "ai"; text: string; type?: string }[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [reflection, setReflection] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState<DraftSummary | null>(null);
  const [language, setLanguage] = useState("javascript");
  const [selectedText, setSelectedText] = useState("");
  const [saveError, setSaveError] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const autosaveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastSavedContent = useRef("");
  const savingRef = useRef(false);
  const monacoEditorRef = useRef<unknown>(null);

  useEffect(() => {
    fetch(`/api/sessions/${params.sessionId}`)
      .then((r) => r.json())
      .then((data: SessionData) => {
        setSession(data);
        setDrafts(data.drafts);
        const lastDraft = data.drafts.at(-1);
        if (lastDraft) {
          setContent(lastDraft.content);
          lastSavedContent.current = lastDraft.content;
        }
        if (data.aiInteractions.length > 0) {
          setAiMessages(data.aiInteractions.flatMap((ai) => [
            { role: "user" as const, text: ai.prompt },
            { role: "ai" as const, text: ai.response },
          ]));
        }
      });
  }, [params.sessionId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages]);

  // Autosave every 60s
  const saveDraft = useCallback(async (isAutoSave: boolean) => {
    if (!session) return;
    if (isAutoSave && content === lastSavedContent.current) return;
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(!isAutoSave);
    setSaveError(false);
    const userId = localStorage.getItem("userId") ?? "learner-1";
    try {
      const res = await fetch("/api/drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ sessionId: session.id, content, isAutoSave }),
      });
      if (!res.ok) throw new Error("Save failed");
      const draft = await res.json();
      setDrafts((prev) => [...prev, { ...draft, content }]);
      lastSavedContent.current = content;
    } catch {
      setSaveError(true);
      setTimeout(() => setSaveError(false), 4000);
    } finally {
      setSaving(false);
      savingRef.current = false;
    }
  }, [session, content]);

  useEffect(() => {
    autosaveRef.current = setInterval(() => saveDraft(true), 60000);
    return () => { if (autosaveRef.current) clearInterval(autosaveRef.current); };
  }, [saveDraft]);

  // Warn on unsaved changes before leaving
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (content !== lastSavedContent.current) {
        saveDraft(true);
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [content, saveDraft]);

  async function sendAiMessage(promptText: string, promptType = "custom") {
    if (!promptText.trim() || !session) return;
    setAiMessages((m) => [...m, { role: "user", text: promptText, type: promptType }]);
    setAiInput("");
    setAiLoading(true);
    const userId = localStorage.getItem("userId") ?? "learner-1";
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ sessionId: session.id, prompt: promptText, promptType, currentContent: content, activeSection: selectedText || undefined }),
      });
      const data = await res.json();
      setAiMessages((m) => [...m, { role: "ai", text: data.response }]);
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSubmit() {
    if (!session) return;
    setSubmitting(true);
    // Save final draft first
    await saveDraft(false);
    const userId = localStorage.getItem("userId") ?? "learner-1";
    await fetch(`/api/sessions/${session.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-id": userId },
      body: JSON.stringify({ reflection }),
    });
    router.push("/learner/submissions");
  }

  if (!session) return <div className="p-6 text-slate-400 animate-pulse">Loading workspace...</div>;
  if (session.status === "SUBMITTED" || session.status === "REVIEWED") {
    return (
      <div className="p-6 text-center py-16">
        <p className="text-4xl mb-3">✅</p>
        <h2 className="text-xl font-bold text-slate-900">Already submitted</h2>
        <p className="text-slate-500 mt-2">This assignment has been submitted and is awaiting review.</p>
      </div>
    );
  }

  const displayContent = selectedDraft ? selectedDraft.content : content;
  const isReadOnly = selectedDraft !== null;

  return (
    <div className="h-full flex overflow-hidden">
      {/* Draft sidebar */}
      <div className="w-48 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-3 border-b border-slate-100">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Drafts</p>
        </div>
        <div className="flex-1 overflow-auto p-2 space-y-1">
          {drafts.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDraft(d.id === selectedDraft?.id ? null : d)}
              className={`w-full text-left px-2 py-2 rounded-lg text-xs transition-colors ${d.id === selectedDraft?.id ? "bg-blue-100 text-blue-700" : "hover:bg-slate-50 text-slate-600"}`}
            >
              <div className="font-medium">{d.isAutoSave ? "● Auto" : `Draft ${d.version}`}</div>
              <div className="text-slate-400">{formatShortTime(d.createdAt)}</div>
            </button>
          ))}
        </div>
        <div className="p-3 border-t border-slate-100 space-y-2">
          <button
            onClick={() => { setSelectedDraft(null); saveDraft(false); }}
            disabled={saving}
            className="w-full bg-slate-900 hover:bg-slate-700 disabled:opacity-50 text-white text-xs py-2 rounded-lg font-medium transition-colors"
          >
            {saving ? "Saving..." : "Save Checkpoint"}
          </button>
          {saveError && (
            <p className="text-xs text-red-500 text-center">Save failed — try again</p>
          )}
          <button
            onClick={() => setShowSubmit(true)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs py-2 rounded-lg font-medium transition-colors"
          >
            Submit ↑
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col border-r border-slate-200">
        {selectedDraft && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between">
            <span className="text-xs text-amber-700 font-medium">Viewing Draft {selectedDraft.version} (read-only)</span>
            <button onClick={() => setSelectedDraft(null)} className="text-xs text-amber-600 hover:text-amber-700">Return to editing</button>
          </div>
        )}
        <div className="flex-1 flex flex-col">
          {session.assignment.type === "CODING" && (
            <div className="flex items-center gap-2 px-4 py-2 border-b border-slate-200 bg-slate-50">
              <label htmlFor="lang-select" className="text-xs font-medium text-slate-500">Language:</label>
              <select
                id="lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="text-xs border border-slate-300 rounded-md px-2 py-1 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
          )}
          <div className="flex-1 p-4">
          {session.assignment.type === "CODING" ? (
            <MonacoEditor
              height="100%"
              language={language}
              theme="vs-light"
              value={displayContent}
              onChange={(v) => !isReadOnly && setContent(v ?? "")}
              onMount={(editor) => {
                monacoEditorRef.current = editor;
                editor.onDidChangeCursorSelection(() => {
                  const sel = editor.getModel()?.getValueInRange(editor.getSelection()!) ?? "";
                  setSelectedText(sel);
                });
              }}
              options={{ readOnly: isReadOnly, minimap: { enabled: false }, fontSize: 13, lineNumbers: "on", wordWrap: "on", scrollBeyondLastLine: false }}
            />
          ) : (
            <textarea
              value={displayContent}
              onChange={(e) => !isReadOnly && setContent(e.target.value)}
              onSelect={(e) => {
                const el = e.currentTarget;
                const sel = el.value.substring(el.selectionStart, el.selectionEnd);
                setSelectedText(sel);
              }}
              readOnly={isReadOnly}
              placeholder="Start writing here..."
              className="w-full h-full resize-none text-sm text-slate-800 leading-relaxed border-0 outline-none bg-transparent placeholder-slate-300 font-mono"
            />
          )}
          </div>
        </div>
      </div>

      {/* AI Coach panel */}
      <div className="w-80 flex flex-col bg-white">
        <div className="p-3 border-b border-slate-100">
          <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">AI Coach</p>
          <div className="grid grid-cols-2 gap-1.5">
            {GUIDED_PROMPTS.map((gp) => (
              <button
                key={gp.promptType}
                onClick={() => sendAiMessage(gp.prompt, gp.promptType)}
                disabled={aiLoading}
                className="text-xs bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-600 rounded-lg px-2 py-1.5 transition-colors font-medium disabled:opacity-50"
              >
                {gp.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto p-3 space-y-3">
          {aiMessages.length === 0 && (
            <p className="text-xs text-slate-400 text-center mt-4">Ask the AI coach for feedback on your work</p>
          )}
          {aiMessages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {aiLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 rounded-lg px-3 py-2 text-xs text-slate-400">Thinking...</div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-3 border-t border-slate-100">
          {selectedText && (
            <div className="flex items-center gap-1.5 mb-2 px-2 py-1.5 bg-blue-50 rounded-lg text-xs text-blue-700">
              <span className="truncate flex-1">Asking about: &ldquo;{selectedText.length > 60 ? selectedText.slice(0, 60) + "..." : selectedText}&rdquo;</span>
              <button onClick={() => setSelectedText("")} className="text-blue-400 hover:text-blue-600 shrink-0">&times;</button>
            </div>
          )}
          <div className="flex gap-2">
            <input
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAiMessage(aiInput); } }}
              placeholder="Ask the AI coach..."
              className="flex-1 text-xs border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              onClick={() => sendAiMessage(aiInput)}
              disabled={aiLoading || !aiInput.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs px-3 rounded-lg font-medium transition-colors"
            >
              →
            </button>
          </div>
          <p className="text-xs text-slate-400 mt-1.5 text-center">
            {session.assignment.aiMode} mode · {session.assignment.aiMode === "COACH" ? "Guidance only" : "Assistance allowed"}
          </p>
        </div>
      </div>

      {/* Submit dialog */}
      {showSubmit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Submit Your Work</h3>
            <p className="text-sm text-slate-500">Before submitting, reflect on your process:</p>
            <p className="text-sm font-medium text-slate-700">What did you learn? What would you do differently?</p>
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              rows={4}
              placeholder="I learned that my thesis needed to be more specific..."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="bg-amber-50 rounded-lg p-3 text-xs text-amber-700">
              ⚠ This action is final. Your last saved checkpoint will be your submission.
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowSubmit(false)} className="flex-1 border border-slate-300 rounded-lg py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={submitting} className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg py-2.5 text-sm font-semibold">
                {submitting ? "Submitting..." : "Submit Final Work"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
