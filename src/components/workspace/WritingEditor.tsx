"use client";

interface WritingEditorProps {
  content: string;
  onChange: (content: string) => void;
  readOnly: boolean;
  placeholder?: string;
}

export function WritingEditor({ content, onChange, readOnly, placeholder = "Start writing here..." }: WritingEditorProps) {
  return (
    <textarea
      value={content}
      onChange={(e) => !readOnly && onChange(e.target.value)}
      readOnly={readOnly}
      placeholder={placeholder}
      className="w-full h-full resize-none text-sm text-slate-800 leading-relaxed border-0 outline-none bg-transparent placeholder-slate-300 font-mono"
    />
  );
}
