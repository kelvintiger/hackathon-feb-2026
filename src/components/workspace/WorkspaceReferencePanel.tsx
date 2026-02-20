"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AssignmentReference } from "@/components/shared/AssignmentReference";
import { formatShortTime } from "@/lib/utils";
import type { DraftSummary, RubricDimension } from "@/types";

interface WorkspaceReferencePanelProps {
  assignment: {
    title: string;
    description: string;
    rubric: RubricDimension[];
    constraints: string | null;
    outputWeight: number;
    effortWeight: number;
  };
  drafts: DraftSummary[];
  selectedDraftId: string | null;
  onSelectDraft: (draft: DraftSummary | null) => void;
  draftsOpen: boolean;
  onToggleDrafts: () => void;
  onSave: () => void;
  onSubmit: () => void;
  saving: boolean;
  saveError: boolean;
}

function getDraftLabel(draft: DraftSummary): string {
  if (draft.source === "AI_APPLY") return "AI Apply";
  if (draft.source === "AUTOSAVE" || draft.isAutoSave) return "Auto";
  return `Draft ${draft.version}`;
}

export function WorkspaceReferencePanel({
  assignment,
  drafts,
  selectedDraftId,
  onSelectDraft,
  draftsOpen,
  onToggleDrafts,
  onSave,
  onSubmit,
  saving,
  saveError,
}: WorkspaceReferencePanelProps) {
  const selectedDraft = drafts.find((draft) => draft.id === selectedDraftId) ?? null;

  return (
    <div className="w-[400px] min-w-[360px] max-w-[460px] border-r border-slate-200 bg-white flex flex-col">
      <div className="border-b border-slate-100 px-4 py-3">
        <p className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Specification</p>
        <p className="text-xs text-slate-400 mt-1">Keep this visible while you work</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <AssignmentReference
          title={assignment.title}
          description={assignment.description}
          constraints={assignment.constraints}
          rubric={assignment.rubric}
          outputWeight={assignment.outputWeight}
          effortWeight={assignment.effortWeight}
        />

        <div className="mt-4 rounded-lg border border-slate-200">
          <button
            onClick={onToggleDrafts}
            className="w-full px-3 py-2.5 text-left flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div>
              <p className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Draft Checkpoints</p>
              <p className="text-xs text-slate-400 mt-0.5">{drafts.length} total</p>
            </div>
            {draftsOpen ? (
              <ChevronDown className="h-4 w-4 text-slate-500" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-500" />
            )}
          </button>

          {draftsOpen && (
            <div className="border-t border-slate-100 p-2 max-h-64 overflow-y-auto space-y-1">
              {drafts.map((draft) => (
                <button
                  key={draft.id}
                  onClick={() => onSelectDraft(draft.id === selectedDraftId ? null : draft)}
                  className={`w-full text-left px-2 py-2 rounded-md text-sm transition-colors ${
                    draft.id === selectedDraftId
                      ? "bg-blue-100 text-blue-700"
                      : "hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div className="font-medium">{getDraftLabel(draft)}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{formatShortTime(draft.createdAt)}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <details className="mt-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2">
          <summary className="cursor-pointer text-xs font-semibold text-slate-600 list-none">
            Data Usage (Fairness)
          </summary>
          <div className="mt-2 space-y-1.5 text-xs text-slate-500">
            <p>
              <span className="font-semibold text-slate-600">Tracked:</span> drafts, in-workspace AI prompts/responses, submission, optional reflection.
            </p>
            <p>
              <span className="font-semibold text-slate-600">Not tracked:</span> webcam/mic, background apps, outside-IDE keystrokes, AI-detector guesses.
            </p>
            <p className="text-slate-600">
              Used to create an auditable grading record for fairer decisions.
            </p>
          </div>
        </details>
      </div>

      <div className="border-t border-slate-100 px-4 py-3 space-y-2">
        {selectedDraft && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-100 rounded-md px-2 py-1.5">
            Viewing {getDraftLabel(selectedDraft)} in read-only mode.
          </p>
        )}
        {saveError && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-md px-2 py-1.5">
            Save failed. Try again.
          </p>
        )}
        <Button onClick={onSave} disabled={saving} size="sm" className="w-full bg-slate-900 hover:bg-slate-700 text-sm">
          {saving ? "Saving..." : "Save Checkpoint"}
        </Button>
        <Button onClick={onSubmit} size="sm" className="w-full bg-blue-600 hover:bg-blue-700 text-sm">
          Submit Final
        </Button>
      </div>
    </div>
  );
}
