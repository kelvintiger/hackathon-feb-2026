"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Message {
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
}

interface AiCoachPanelProps {
  messages: Message[];
  onAsk: (text: string, type: string) => void;
  onRequestEdit: (instruction: string, target: "selection" | "draft") => void;
  onApply: (interactionId: string, proposalId: string) => void;
  onReject: (interactionId: string, proposalId: string) => void;
  loading: boolean;
  aiMode: string;
  sessionType: string;
  hasSelection: boolean;
}

const WRITING_PROMPTS = [
  { label: "Critique", promptType: "critique", prompt: "Please critique my work so far. What's weak and what needs to be stronger?" },
  { label: "Find Gaps", promptType: "find_gaps", prompt: "What's missing from my work? What arguments or sections should I add?" },
  { label: "Improve Structure", promptType: "improve_structure", prompt: "How should I reorganize this for better flow and structure?" },
  { label: "Explain", promptType: "explain", prompt: "Can you explain the key concept I should be demonstrating here?" },
];

const CODING_PROMPTS = [
  { label: "Debug", promptType: "debug", prompt: "Help me debug this code. What is likely wrong?" },
  { label: "Refactor", promptType: "improve_structure", prompt: "How can I refactor this code to be cleaner and easier to maintain?" },
  { label: "Add Tests", promptType: "suggest_tests", prompt: "Suggest useful test cases for this code." },
  { label: "Explain", promptType: "explain", prompt: "Explain what this code is doing and where it can fail." },
];

export function AiCoachPanel({
  messages,
  onAsk,
  onRequestEdit,
  onApply,
  onReject,
  loading,
  aiMode,
  sessionType,
  hasSelection,
}: AiCoachPanelProps) {
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const guidedPrompts = sessionType === "CODING" ? CODING_PROMPTS : WRITING_PROMPTS;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleAsk() {
    if (!input.trim() || loading) return;
    onAsk(input, "custom");
    setInput("");
  }

  function handleEdit(target: "selection" | "draft") {
    if (loading) return;
    const instruction = input.trim()
      ? input.trim()
      : target === "selection"
        ? "Improve this selected part for clarity and rubric alignment."
        : "Improve my draft for clarity and rubric alignment.";
    onRequestEdit(instruction, target);
    if (input.trim()) setInput("");
  }

  return (
    <div className="w-80 flex flex-col bg-white">
      <div className="p-3 border-b border-slate-100 space-y-2">
        <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider">AI Agent</p>
        <div className="grid grid-cols-2 gap-1.5">
          {guidedPrompts.map((gp) => (
            <button
              key={gp.promptType}
              onClick={() => onAsk(gp.prompt, gp.promptType)}
              disabled={loading}
              className="text-xs bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-600 rounded-lg px-2 py-1.5 transition-colors font-medium disabled:opacity-50"
            >
              {gp.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-slate-400 text-center mt-4">Ask for guidance or request an edit proposal.</p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[95%] rounded-lg px-3 py-2 text-xs leading-relaxed ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"}`}>
              <p>{msg.text}</p>
              {msg.proposal && (
                <div className="mt-2 rounded border border-slate-200 bg-white p-2 space-y-2 text-slate-700">
                  <p className="font-medium text-xs">{msg.proposal.summary}</p>
                  {msg.proposal.learningNudge && (
                    <p className="text-[11px] text-slate-500">{msg.proposal.learningNudge}</p>
                  )}
                  <pre className="text-[10px] bg-slate-50 rounded p-2 max-h-28 overflow-auto whitespace-pre-wrap">{msg.proposal.proposedContent}</pre>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="h-6 px-2 text-[10px] bg-green-600 hover:bg-green-700"
                      disabled={loading || msg.editStatus !== "PROPOSED" || !msg.interactionId}
                      onClick={() => msg.interactionId && onApply(msg.interactionId, msg.proposal!.proposalId)}
                    >
                      Apply
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 px-2 text-[10px]"
                      disabled={loading || msg.editStatus !== "PROPOSED" || !msg.interactionId}
                      onClick={() => msg.interactionId && onReject(msg.interactionId, msg.proposal!.proposalId)}
                    >
                      Reject
                    </Button>
                    {msg.editStatus && msg.editStatus !== "PROPOSED" && (
                      <span className="text-[10px] text-slate-500 self-center">{msg.editStatus}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-lg px-3 py-2 text-xs text-slate-400">Thinking...</div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-3 border-t border-slate-100 space-y-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleAsk();
            }
          }}
          placeholder="Ask or describe an edit..."
          className="text-xs h-8"
        />
        <div className="grid grid-cols-3 gap-2">
          <Button onClick={handleAsk} disabled={loading || !input.trim()} size="sm" className="h-7 text-[10px] bg-blue-600 hover:bg-blue-700">
            Ask
          </Button>
          <Button onClick={() => handleEdit("selection")} disabled={loading || !hasSelection} size="sm" variant="outline" className="h-7 text-[10px]">
            Edit Selection
          </Button>
          <Button onClick={() => handleEdit("draft")} disabled={loading} size="sm" variant="outline" className="h-7 text-[10px]">
            Edit Draft
          </Button>
        </div>
        <p className="text-xs text-slate-400 text-center">
          {aiMode} mode · {hasSelection ? "Selection ready" : "No selection"}
        </p>
      </div>
    </div>
  );
}
