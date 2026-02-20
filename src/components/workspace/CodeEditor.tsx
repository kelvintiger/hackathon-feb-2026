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
  height?: string | number;
  nonInteractive?: boolean;
  showLineNumbers?: boolean;
}

export function CodeEditor({
  code,
  onChange,
  onSelectionChange,
  readOnly,
  language = "javascript",
  height = "100%",
  nonInteractive = false,
  showLineNumbers = true,
}: CodeEditorProps) {
  const editor = (
    <MonacoEditor
      height={height}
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
        domReadOnly: readOnly,
        minimap: { enabled: false },
        fontSize: 13,
        lineNumbers: showLineNumbers ? "on" : "off",
        wordWrap: "on",
        scrollBeyondLastLine: false,
        automaticLayout: true,
        renderLineHighlight: readOnly && nonInteractive ? "none" : "line",
        cursorWidth: readOnly && nonInteractive ? 0 : 2,
        selectionHighlight: !(readOnly && nonInteractive),
        occurrencesHighlight: readOnly && nonInteractive ? "off" : "singleFile",
      }}
    />
  );

  if (!nonInteractive) {
    return editor;
  }

  return (
    <div className="pointer-events-none">
      {editor}
    </div>
  );
}
