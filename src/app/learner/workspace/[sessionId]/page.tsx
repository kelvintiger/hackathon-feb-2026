"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { DraftSummary } from "@/types";
import { DraftSidebar } from "@/components/workspace/DraftSidebar";
import { EditorSection } from "@/components/workspace/EditorSection";
import { AiCoachPanel } from "@/components/workspace/AiCoachPanel";
import { SubmitDialog } from "@/components/workspace/SubmitDialog";

type SessionData = { id: string; assignment: { title: string; type: string; aiMode: string }; status: string; drafts: DraftSummary[]; aiInteractions: { prompt: string; response: string }[] };

export default function WorkspacePage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const [session, setSession] = useState<SessionData | null>(null);
  const [content, setContent] = useState("");
  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "ai"; text: string; type?: string }[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDraft, setSelectedDraft] = useState<DraftSummary | null>(null);
  const [language, setLanguage] = useState("javascript");
  const autosaveRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastSavedContent = useRef("");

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
            { role: "user" as const, text: ai.prompt },
            { role: "ai" as const, text: ai.response },
          ]));
        }
      });
  }, [params.sessionId]);

  const saveDraft = useCallback(async (isAutoSave: boolean) => {
    if (!session || (isAutoSave && content === lastSavedContent.current)) return;
    setSaving(!isAutoSave);
    const userId = localStorage.getItem("userId") ?? "learner-1";
    const res = await fetch("/api/drafts", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-user-id": userId },
      body: JSON.stringify({ sessionId: session.id, content, isAutoSave }),
    });
    const draft = await res.json();
    setDrafts((prev) => [...prev, { ...draft, content }]);
    lastSavedContent.current = content;
    setSaving(false);
  }, [session, content]);

  useEffect(() => {
    autosaveRef.current = setInterval(() => saveDraft(true), 60000);
    return () => { if (autosaveRef.current) clearInterval(autosaveRef.current); };
  }, [saveDraft]);

  async function sendAiMessage(promptText: string, promptType = "custom") {
    if (!promptText.trim() || !session) return;
    setAiMessages((m) => [...m, { role: "user", text: promptText, type: promptType }]);
    setAiLoading(true);
    const userId = localStorage.getItem("userId") ?? "learner-1";
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-user-id": userId },
        body: JSON.stringify({ sessionId: session.id, prompt: promptText, promptType, currentContent: content }),
      });
      const data = await res.json();
      setAiMessages((m) => [...m, { role: "ai", text: data.response }]);
    } finally { setAiLoading(false); }
  }

  async function handleSubmit(reflection: string) {
    if (!session) return;
    setSubmitting(true);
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
  if (session.status === "SUBMITTED" || session.status === "REVIEWED") return (
    <div className="p-6 text-center py-16">
      <p className="text-4xl mb-3">✅</p>
      <h2 className="text-xl font-bold text-slate-900">Already submitted</h2>
      <p className="text-slate-500 mt-2">This assignment has been submitted and is awaiting review.</p>
    </div>
  );

  return (
    <div className="h-full flex overflow-hidden">
      <DraftSidebar
        drafts={drafts} selectedDraftId={selectedDraft?.id ?? null} onSelectDraft={setSelectedDraft}
        onSave={() => { setSelectedDraft(null); saveDraft(false); }} onSubmit={() => setShowSubmit(true)} saving={saving}
      />
      <EditorSection
        sessionType={session.assignment.type} displayContent={selectedDraft ? selectedDraft.content : content}
        isReadOnly={selectedDraft !== null} selectedDraftVersion={selectedDraft?.version ?? null}
        language={language} onLanguageChange={setLanguage} onChange={setContent} onExitReadOnly={() => setSelectedDraft(null)}
      />
      <AiCoachPanel messages={aiMessages} onSend={sendAiMessage} loading={aiLoading} aiMode={session.assignment.aiMode} />
      <SubmitDialog open={showSubmit} onClose={() => setShowSubmit(false)} onSubmit={handleSubmit} submitting={submitting} />
    </div>
  );
}
