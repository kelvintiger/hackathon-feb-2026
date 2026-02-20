"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, FileText, ListChecks } from "lucide-react";
import type { DraftSummary, RubricDimension } from "@/types";
import { DraftSidebar } from "@/components/workspace/DraftSidebar";
import { EditorSection } from "@/components/workspace/EditorSection";
import { AiCoachPanel } from "@/components/workspace/AiCoachPanel";
import { SubmitDialog } from "@/components/workspace/SubmitDialog";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { AssignmentReference } from "@/components/shared/AssignmentReference";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type SessionData = {
  id: string;
  assignment: {
    title: string;
    description: string;
    type: string;
    rubric: RubricDimension[];
    constraints: string | null;
    aiMode: string;
    outputWeight: number;
    effortWeight: number;
  };
  learner: { id: string; name: string };
  status: string;
  drafts: DraftSummary[];
  aiInteractions: {
    id: string;
    prompt: string;
    response: string;
    promptType?: string | null;
    intent?: "ask" | "edit" | null;
    editStatus?: "PROPOSED" | "APPLIED" | "REJECTED" | null;
  }[];
};

type ChatMessage = {
  role: "user" | "ai";
  text: string;
  type?: string;
  interactionId?: string;
  editStatus?: "PROPOSED" | "APPLIED" | "REJECTED";
  proposal?: {
    proposalId: string;
    summary: string;
    proposedContent: string;
    learningNudge?: string;
  } | null;
};

function WorkspaceSkeleton() {
  return (
    <div className="h-full flex overflow-hidden animate-pulse">
      {/* Draft sidebar skeleton */}
      <div className="w-52 border-r border-slate-200 p-4 space-y-3 flex-shrink-0 bg-white">
        <div className="h-4 w-28 bg-slate-200 rounded" />
        <div className="space-y-2 mt-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-slate-100 rounded-lg" />
          ))}
        </div>
        <div className="mt-auto pt-4 space-y-2">
          <div className="h-9 bg-slate-200 rounded-lg" />
          <div className="h-9 bg-slate-100 rounded-lg" />
        </div>
      </div>
      {/* Editor skeleton */}
      <div className="flex-1 p-6 space-y-3">
        <div className="h-full bg-slate-100 rounded-xl" />
      </div>
      {/* AI panel skeleton */}
      <div className="w-72 border-l border-slate-200 p-4 space-y-3 flex-shrink-0">
        <div className="h-4 w-24 bg-slate-200 rounded" />
        <div className="flex gap-2 flex-wrap mt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-7 w-20 bg-slate-100 rounded-full" />
          ))}
        </div>
        <div className="mt-4 space-y-3">
          <div className="h-16 bg-slate-100 rounded-lg" />
          <div className="h-12 bg-slate-50 rounded-lg ml-8" />
        </div>
      </div>
    </div>
  );
}

export default function WorkspacePage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState<DraftSummary | null>(null);
  const [showAssignmentReference, setShowAssignmentReference] = useState(false);
  const [language, setLanguage] = useState("javascript");
  const [selectedText, setSelectedText] = useState("");
  const [aiError, setAiError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const autosaveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastSavedContent = useRef("");
  const savingRef = useRef(false);

  useEffect(() => {
    fetch(`/api/sessions/${params.sessionId}`)
      .then((r) => r.json())
      .then((data: SessionData) => {
        setSession(data);
        setDrafts(data.drafts);
        const lastDraft = data.drafts.at(-1);
        if (lastDraft) { setContent(lastDraft.content); lastSavedContent.current = lastDraft.content; }
        if (data.aiInteractions.length > 0) {
          setAiMessages(data.aiInteractions.flatMap((ai) => [
            { role: "user" as const, text: ai.prompt, type: ai.promptType ?? "custom" },
            {
              role: "ai" as const,
              text: ai.response,
              interactionId: ai.id,
              editStatus: ai.editStatus ?? undefined,
            },
          ]));
        }
      })
      .finally(() => setLoading(false));
  }, [params.sessionId]);

  const saveDraft = useCallback(async (isAutoSave: boolean) => {
    if (!session) return;
    if (isAutoSave && content === lastSavedContent.current) return;
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(!isAutoSave);
    setSaveError(false);
    const userId = session.learner.id;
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

  function inferIntent(promptText: string, promptType: string): "ask" | "edit" {
    if (promptType !== "custom") return "ask";
    const lower = promptText.toLowerCase();
    if (lower.startsWith("/edit") || lower.startsWith("/fix")) return "edit";
    if (/\b(edit|rewrite|refactor|fix|change|update|polish|clean up)\b/.test(lower)) return "edit";
    return "ask";
  }

  async function sendAiMessage(promptText: string, promptType = "custom") {
    if (!promptText.trim() || !session) return;
    const intent = inferIntent(promptText, promptType);
    const resolvedPromptType = intent === "edit"
      ? (selectedText.trim().length > 0 ? "edit_selection" : "edit_draft")
      : promptType;

    setAiMessages((m) => [...m, { role: "user", text: promptText, type: promptType }]);
    setAiLoading(true);
    setAiError(null);
    const userId = session.learner.id;
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({
          sessionId: session.id,
          prompt: promptText,
          promptType: resolvedPromptType,
          intent,
          language,
          currentContent: content,
          activeSection: selectedText || undefined,
          selection: selectedText || undefined,
        }),
      });
      if (!res.ok) {
        let errorText = "Failed to get AI response.";
        try {
          const errData = await res.json();
          if (errData?.error) errorText = errData.error;
        } catch {
          // ignore
        }
        setAiError(errorText);
        setAiMessages((m) => [...m, { role: "ai", text: "I couldn't process that request right now. Please try again." }]);
        return;
      }
      const data = await res.json();
      setAiMessages((m) => [...m, {
        role: "ai",
        text: data.assistantMessage ?? data.response,
        interactionId: data.id,
        editStatus: data.proposal ? "PROPOSED" : undefined,
        proposal: data.proposal ?? null,
      }]);
    } catch {
      setAiError("Network error while contacting AI. You can continue editing manually.");
      setAiMessages((m) => [...m, { role: "ai", text: "Network issue detected. Please retry." }]);
    } finally { setAiLoading(false); }
  }

  async function handleApply(interactionId: string, proposalId: string) {
    if (!session) return;
    const userId = session.learner.id;
    setAiError(null);
    const res = await fetch("/api/ai/coach/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-id": userId },
      body: JSON.stringify({ sessionId: session.id, interactionId, proposalId }),
    });
    if (!res.ok) {
      let errorText = "Failed to apply proposal.";
      try {
        const errData = await res.json();
        if (errData?.error) errorText = errData.error;
      } catch {
        // ignore
      }
      setAiError(errorText);
      return;
    }
    const data = await res.json();
    setSelectedDraft(null);
    setContent(data.content);
    lastSavedContent.current = data.content;
    setDrafts((prev) => [...prev, { ...data.draft, content: data.content, isAutoSave: false }]);
    setAiMessages((prev) =>
      prev.map((m) => (m.interactionId === interactionId ? { ...m, editStatus: "APPLIED" } : m))
    );
  }

  async function handleReject(interactionId: string, proposalId: string) {
    if (!session) return;
    const userId = session.learner.id;
    setAiError(null);
    const res = await fetch("/api/ai/coach/reject", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-id": userId },
      body: JSON.stringify({ sessionId: session.id, interactionId, proposalId }),
    });
    if (!res.ok) {
      let errorText = "Failed to reject proposal.";
      try {
        const errData = await res.json();
        if (errData?.error) errorText = errData.error;
      } catch {
        // ignore
      }
      setAiError(errorText);
      return;
    }
    setAiMessages((prev) =>
      prev.map((m) => (m.interactionId === interactionId ? { ...m, editStatus: "REJECTED" } : m))
    );
  }

  async function handleSubmit(reflection: string) {
    if (!session) return;
    setSubmitting(true);
    await saveDraft(false);
    const userId = session.learner.id;
    await fetch(`/api/sessions/${session.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-id": userId },
      body: JSON.stringify({ reflection }),
    });
    router.push("/learner/submissions");
  }

  if (loading) return <WorkspaceSkeleton />;

  if (!session) return (
    <div className="p-6 text-center py-16">
      <p className="font-medium text-red-600">Failed to load workspace</p>
      <p className="text-sm text-slate-400 mt-1">Please go back and try again.</p>
    </div>
  );

  if (session.status === "SUBMITTED" || session.status === "REVIEWED") return (
    <div className="p-6 text-center py-16">
      <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
        <CheckCircle className="h-6 w-6 text-green-500" />
      </div>
      <h2 className="text-xl font-bold text-slate-900">Already submitted</h2>
      <p className="text-slate-500 text-sm mt-2">This assignment has been submitted and is awaiting review.</p>
    </div>
  );

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Title bar */}
      <div className="h-10 border-b border-slate-200 bg-white flex items-center px-4 gap-3 flex-shrink-0">
        <span className="text-sm font-semibold text-slate-900 truncate">{session.assignment.title}</span>
        <span className="text-slate-300 text-xs">·</span>
        <span className="text-xs text-slate-500 uppercase tracking-wider">{session.assignment.type}</span>
        <span className="text-slate-300 text-xs">·</span>
        <span className="text-xs text-slate-500">{session.assignment.rubric.length} rubric dimensions</span>
        <div className="ml-auto">
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={() => setShowAssignmentReference(true)}
          >
            <FileText className="h-3.5 w-3.5 mr-1.5" />
            Prompt & Rubric
          </Button>
        </div>
      </div>

      {/* Workspace panels */}
      <div className="flex-1 flex overflow-hidden">
        <ErrorBoundary>
          <DraftSidebar
            drafts={drafts} selectedDraftId={selectedDraft?.id ?? null} onSelectDraft={setSelectedDraft}
            onSave={() => { setSelectedDraft(null); saveDraft(false); }} onSubmit={() => setShowSubmit(true)} saving={saving}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <EditorSection
            sessionType={session.assignment.type} displayContent={selectedDraft ? selectedDraft.content : content}
            isReadOnly={selectedDraft !== null} selectedDraftVersion={selectedDraft?.version ?? null}
            language={language}
            onLanguageChange={setLanguage}
            onChange={setContent}
            onSelectionChange={setSelectedText}
            onExitReadOnly={() => setSelectedDraft(null)}
          />
        </ErrorBoundary>
        <ErrorBoundary>
          <AiCoachPanel
            messages={aiMessages}
            onSend={sendAiMessage}
            onApply={handleApply}
            onReject={handleReject}
            loading={aiLoading}
            errorMessage={aiError}
            aiMode={session.assignment.aiMode}
            sessionType={session.assignment.type}
            hasSelection={selectedText.trim().length > 0}
          />
        </ErrorBoundary>
        <SubmitDialog open={showSubmit} onClose={() => setShowSubmit(false)} onSubmit={handleSubmit} submitting={submitting} />
      </div>
      <Dialog open={showAssignmentReference} onOpenChange={setShowAssignmentReference}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-slate-600" />
              Assignment Reference
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto pr-1">
            <AssignmentReference
              title={session.assignment.title}
              description={session.assignment.description}
              constraints={session.assignment.constraints}
              rubric={session.assignment.rubric}
              outputWeight={session.assignment.outputWeight}
              effortWeight={session.assignment.effortWeight}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
