"use client";

import dynamic from "next/dynamic";

// Lazy-load Monaco to avoid SSR errors (Monaco uses window/document)
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-slate-50">
      <p className="text-sm text-slate-400">Loading editor...</p>
    </div>
  ),
});

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  onSelectionChange?: (selection: string) => void;
  readOnly: boolean;
  language?: string;
}

export function CodeEditor({
  code,
  onChange,
  onSelectionChange,
  readOnly,
  language = "javascript",
}: CodeEditorProps) {
  return (
    <MonacoEditor
      height="100%"
      language={language}
      theme="vs-light"
      value={code}
      onChange={(v) => !readOnly && onChange(v ?? "")}
      onMount={(editor) => {
        editor.onDidChangeCursorSelection((e) => {
          const model = editor.getModel();
          if (!model) return;
          const selected = model.getValueInRange(e.selection);
          onSelectionChange?.(selected);
        });
      }}
      options={{
        readOnly,
        minimap: { enabled: false },
        fontSize: 13,
        lineNumbers: "on",
        wordWrap: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
      }}
    />
  );
}
