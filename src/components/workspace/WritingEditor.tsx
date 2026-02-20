"use client";

interface WritingEditorProps {
  content: string;
  onChange: (content: string) => void;
  onSelectionChange?: (selection: string) => void;
  readOnly: boolean;
  placeholder?: string;
}

export function WritingEditor({
  content,
  onChange,
  onSelectionChange,
  readOnly,
  placeholder = "Start writing here...",
}: WritingEditorProps) {
  function reportSelection(target: HTMLTextAreaElement, allowClear: boolean) {
    const { selectionStart, selectionEnd, value } = target;
    const selection = selectionStart !== selectionEnd ? value.slice(selectionStart, selectionEnd) : "";
    if (!selection && !allowClear) return;
    onSelectionChange?.(selection);
  }

  return (
    <textarea
      value={content}
      onChange={(e) => !readOnly && onChange(e.target.value)}
      onSelect={(e) => reportSelection(e.currentTarget, false)}
      onMouseUp={(e) => reportSelection(e.currentTarget, true)}
      onKeyUp={(e) => reportSelection(e.currentTarget, true)}
      readOnly={readOnly}
      placeholder={placeholder}
      className="w-full h-full resize-none text-sm text-slate-800 leading-relaxed border-0 outline-none bg-transparent placeholder-slate-300 font-mono"
    />
  );
}
