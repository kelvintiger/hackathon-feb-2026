"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface SubmitDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (reflection: string) => void;
  submitting: boolean;
}

export function SubmitDialog({ open, onClose, onSubmit, submitting }: SubmitDialogProps) {
  const [reflection, setReflection] = useState("");

  function handleSubmit() {
    onSubmit(reflection);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Submit Your Work</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-slate-500">Before submitting, reflect on your process:</p>
          <p className="text-sm font-medium text-slate-700">What did you learn? What would you do differently?</p>
          <Textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            rows={4}
            placeholder="I learned that my thesis needed to be more specific..."
            className="resize-none"
          />
          <div className="bg-amber-50 rounded-lg p-3 text-sm text-amber-700 font-medium">
            ⚠ This action is final. Your last saved checkpoint will be your submission.
          </div>
        </div>
        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            {submitting ? "Submitting..." : "Submit Final Work"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
