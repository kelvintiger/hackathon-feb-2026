"use client";

import { Button } from "@/components/ui/button";
import { formatShortTime } from "@/lib/utils";
import type { DraftSummary } from "@/types";

interface DraftSidebarProps {
  drafts: DraftSummary[];
  selectedDraftId: string | null;
  onSelectDraft: (draft: DraftSummary | null) => void;
  onSave: () => void;
  onSubmit: () => void;
  saving: boolean;
}

export function DraftSidebar({ drafts, selectedDraftId, onSelectDraft, onSave, onSubmit, saving }: DraftSidebarProps) {
  function getLabel(d: DraftSummary): string {
    if (d.source === "AI_APPLY") return "AI Apply";
    if (d.source === "AUTOSAVE" || d.isAutoSave) return "● Auto";
    return `Draft ${d.version}`;
  }

  return (
    <div className="w-48 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-3 border-b border-slate-100">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Drafts</p>
      </div>
      <div className="flex-1 overflow-auto p-2 space-y-1">
        {drafts.map((d) => (
          <button
            key={d.id}
            onClick={() => onSelectDraft(d.id === selectedDraftId ? null : d)}
            className={`w-full text-left px-2 py-2 rounded-lg text-xs transition-colors ${
              d.id === selectedDraftId
                ? "bg-blue-100 text-blue-700"
                : "hover:bg-slate-50 text-slate-600"
            }`}
          >
            <div className="font-medium">{getLabel(d)}</div>
            <div className="text-slate-400">{formatShortTime(d.createdAt)}</div>
          </button>
        ))}
      </div>
      <div className="p-3 border-t border-slate-100 space-y-2">
        <Button
          onClick={onSave}
          disabled={saving}
          variant="default"
          size="sm"
          className="w-full bg-slate-900 hover:bg-slate-700 text-xs"
        >
          {saving ? "Saving..." : "Save Checkpoint"}
        </Button>
        <Button
          onClick={onSubmit}
          size="sm"
          className="w-full bg-blue-600 hover:bg-blue-700 text-xs"
        >
          Submit ↑
        </Button>
      </div>
    </div>
  );
}
