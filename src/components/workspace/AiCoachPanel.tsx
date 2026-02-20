"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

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
  onSend: (text: string, type: string) => void;
  onApply: (interactionId: string, proposalId: string) => void;
  onReject: (interactionId: string, proposalId: string) => void;
  onClearSelection?: () => void;
  loading: boolean;
  errorMessage?: string | null;
  aiMode: string;
  sessionType: string;
  hasSelection: boolean;
  selectedText?: string;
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

type MarkdownSegment =
  | { kind: "text"; content: string }
  | { kind: "code"; language: string | null; content: string };

function parseMarkdownBlocks(text: string): MarkdownSegment[] {
  const pattern = /```([a-zA-Z0-9_-]+)?\n?([\s\S]*?)```/g;
  const segments: MarkdownSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: "text", content: text.slice(lastIndex, match.index) });
    }
    segments.push({
      kind: "code",
      language: match[1] ?? null,
      content: (match[2] ?? "").trimEnd(),
    });
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    segments.push({ kind: "text", content: text.slice(lastIndex) });
  }

  return segments;
}

function renderInlineMarkdown(line: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      tokens.push(
        <code key={`${match.index}-code`} className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px] font-mono">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={`${match.index}-strong`} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else {
      tokens.push(token);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }

  return tokens;
}

function MessageMarkdown({ text }: { text: string }) {
  const segments = parseMarkdownBlocks(text);

  return (
    <div>
      {segments.map((segment, index) => {
        if (segment.kind === "code") {
          return (
            <div key={`code-${index}`} className="rounded-md border border-slate-200 bg-slate-50 text-slate-900 overflow-hidden">
              {segment.language && (
                <div className="px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-500 border-b border-slate-200 bg-white">
                  {segment.language}
                </div>
              )}
              <pre className="px-2 py-1.5 text-[11px] leading-snug overflow-x-auto">
                <code>{segment.content}</code>
              </pre>
            </div>
          );
        }

        return (
          <div key={`text-${index}`} className="space-y-1">
            {segment.content.split("\n").map((line, lineIndex) => (
              <p key={`line-${index}-${lineIndex}`} className="whitespace-pre-wrap break-words leading-snug">
                {line.length > 0 ? renderInlineMarkdown(line) : "\u00A0"}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function AiCoachPanel({
  messages,
  onSend,
  onApply,
  onReject,
  onClearSelection,
  loading,
  errorMessage,
  aiMode,
  sessionType,
  hasSelection,
  selectedText,
}: AiCoachPanelProps) {
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const guidedPrompts = sessionType === "CODING" ? CODING_PROMPTS : WRITING_PROMPTS;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(180, el.scrollHeight)}px`;
  }, [input]);

  function handleSend() {
    if (!input.trim() || loading) return;
    onSend(input, "custom");
    setInput("");
  }

  return (
    <div className="w-[24rem] flex flex-col bg-white">
      <div className="p-3 border-b border-slate-100 space-y-2">
        <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider">AI Agent</p>
        {/* <div className="grid grid-cols-2 gap-1.5">
          {guidedPrompts.map((gp) => (
            <button
              key={gp.promptType}
              onClick={() => onSend(gp.prompt, gp.promptType)}
              disabled={loading}
              className="text-xs bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-600 rounded-lg px-2 py-1.5 transition-colors font-medium disabled:opacity-50"
            >
              {gp.label}
            </button>
          ))}
        </div> */}
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-slate-400 text-center mt-4">Ask for guidance or request an edit proposal.</p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[95%] rounded-lg px-3 py-2 text-xs leading-relaxed ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"}`}>
              {msg.role === "ai" ? (
                <MessageMarkdown text={msg.text} />
              ) : (
                <p className="whitespace-pre-wrap break-words">{msg.text}</p>
              )}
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
        {hasSelection && selectedText && (
          <div className="rounded-md border border-blue-100 bg-blue-50 px-2 py-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider">Selected Text Target</p>
              {onClearSelection && (
                <button
                  onClick={onClearSelection}
                  className="text-[10px] text-blue-600 hover:text-blue-700 underline"
                >
                  Clear
                </button>
              )}
            </div>
            <p className="text-[11px] text-blue-800 mt-1 line-clamp-2 whitespace-pre-wrap">{selectedText}</p>
          </div>
        )}
        {errorMessage && (
          <div className="text-[11px] text-red-700 bg-red-50 border border-red-100 rounded px-2 py-1">
            {errorMessage}
          </div>
        )}
        <Textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask anything or request an edit..."
          rows={1}
          className="text-xs min-h-[32px] max-h-[180px] resize-none"
        />
        <Button onClick={handleSend} disabled={loading || !input.trim()} size="sm" className="h-7 w-full text-[10px] bg-blue-600 hover:bg-blue-700">
          Send
        </Button>
        <p className="text-xs text-slate-400 text-center">
          {aiMode} mode · {hasSelection ? "Edit target: selection" : "Edit target: full draft"}
        </p>
      </div>
    </div>
  );
}
