"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const GUIDED_PROMPTS = [
  { label: "Critique", promptType: "critique", prompt: "Please critique my work so far. What's weak and what needs to be stronger?" },
  { label: "Find Gaps", promptType: "find_gaps", prompt: "What's missing from my work? What arguments or sections should I add?" },
  { label: "Improve Structure", promptType: "improve_structure", prompt: "How should I reorganize this for better flow and structure?" },
  { label: "Explain", promptType: "explain", prompt: "Can you explain the key concept I should be demonstrating here?" },
];

interface Message {
  role: "user" | "ai";
  text: string;
  type?: string;
}

interface AiCoachPanelProps {
  messages: Message[];
  onSend: (text: string, type: string) => void;
  loading: boolean;
  aiMode: string;
}

export function AiCoachPanel({ messages, onSend, loading, aiMode }: AiCoachPanelProps) {
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend() {
    if (!input.trim() || loading) return;
    onSend(input, "custom");
    setInput("");
  }

  return (
    <div className="w-80 flex flex-col bg-white">
      <div className="p-3 border-b border-slate-100">
        <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">AI Coach</p>
        <div className="grid grid-cols-2 gap-1.5">
          {GUIDED_PROMPTS.map((gp) => (
            <button
              key={gp.promptType}
              onClick={() => onSend(gp.prompt, gp.promptType)}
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
          <p className="text-xs text-slate-400 text-center mt-4">Ask the AI coach for feedback on your work</p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"}`}>
              {msg.text}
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

      <div className="p-3 border-t border-slate-100">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Ask the AI coach..."
            className="flex-1 text-xs h-8"
          />
          <Button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-xs px-3 h-8"
          >
            →
          </Button>
        </div>
        <p className="text-xs text-slate-400 mt-1.5 text-center">
          {aiMode} mode · {aiMode === "COACH" ? "Guidance only" : "Assistance allowed"}
        </p>
      </div>
    </div>
  );
}
