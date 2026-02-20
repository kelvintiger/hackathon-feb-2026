"use client";

import { useState, useCallback, useEffect, useRef, type TextareaHTMLAttributes } from "react";
import type { RubricDimension } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ColumnDef {
  label: string;
}

const DEFAULT_COLUMNS: ColumnDef[] = [
  { label: "Failing" },
  { label: "Poor" },
  { label: "Fair" },
  { label: "Good" },
  { label: "Excellent" },
];

interface RowDef {
  name: string;
  maxPoints: number;
  cellPoints: number[];
  descriptions: string[];
}

function defaultCellPoints(maxPoints: number, numCols: number): number[] {
  return Array.from({ length: numCols }, (_, i) =>
    Math.round(((i + 1) / numCols) * maxPoints)
  );
}

function buildRowsFromRubric(
  rubric: RubricDimension[],
  columns: ColumnDef[]
): RowDef[] {
  if (rubric.length === 0) {
    return [
      {
        name: "",
        maxPoints: 5,
        cellPoints: defaultCellPoints(5, columns.length),
        descriptions: columns.map(() => ""),
      },
    ];
  }
  return rubric.map((dim) => {
    const descriptions = columns.map((col) => {
      const level = dim.levels?.find((l) => l.label === col.label);
      return level?.description ?? "";
    });
    const cellPoints = columns.map((col, i) => {
      const level = dim.levels?.find((l) => l.label === col.label);
      return level?.score ?? Math.round(((i + 1) / columns.length) * dim.maxPoints);
    });
    return { name: dim.dimension, maxPoints: dim.maxPoints, cellPoints, descriptions };
  });
}

function syncToRubric(rows: RowDef[], columns: ColumnDef[]): RubricDimension[] {
  return rows.map((row) => {
    const levels = columns
      .map((col, ci) => {
        const desc = row.descriptions[ci]?.trim();
        if (!desc) return null;
        return {
          label: col.label,
          score: row.cellPoints[ci],
          description: desc,
        };
      })
      .filter((l): l is NonNullable<typeof l> => l !== null);
    return {
      dimension: row.name,
      description: levels.map((l) => l.description).join("; ") || "",
      maxPoints: row.maxPoints,
      levels,
    };
  });
}

function AutoTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0";
    el.style.height = el.scrollHeight + "px";
  }, []);
  useEffect(resize, [props.value, resize]);
  return (
    <textarea
      {...props}
      ref={ref}
      onInput={(e) => {
        resize();
        props.onInput?.(e);
      }}
      rows={1}
    />
  );
}

interface Props {
  rubric: RubricDimension[];
  onChange: (rubric: RubricDimension[]) => void;
}

export default function RubricGridEditor({ rubric, onChange }: Props) {
  const columns = DEFAULT_COLUMNS;
  const [rows, setRows] = useState<RowDef[]>(() =>
    buildRowsFromRubric(rubric, DEFAULT_COLUMNS)
  );
  const initialized = useRef(false);
  const internalUpdate = useRef(false);

  useEffect(() => {
    if (internalUpdate.current) {
      internalUpdate.current = false;
      return;
    }
    if (initialized.current) return;
    initialized.current = true;
    setRows(buildRowsFromRubric(rubric, DEFAULT_COLUMNS));
  }, [rubric]);

  // Re-init when rubric is replaced externally (e.g. template switch)
  const prevRubricRef = useRef(rubric);
  useEffect(() => {
    if (!initialized.current) return;
    if (internalUpdate.current) return;
    if (prevRubricRef.current !== rubric) {
      prevRubricRef.current = rubric;
      setRows(buildRowsFromRubric(rubric, DEFAULT_COLUMNS));
    }
  });

  const emit = useCallback(
    (nextRows: RowDef[], nextCols: ColumnDef[]) => {
      internalUpdate.current = true;
      onChange(syncToRubric(nextRows, nextCols));
    },
    [onChange]
  );

  function addRow() {
    const nextRows = [
      ...rows,
      {
        name: "",
        maxPoints: 5,
        cellPoints: defaultCellPoints(5, columns.length),
        descriptions: columns.map(() => ""),
      },
    ];
    setRows(nextRows);
    emit(nextRows, columns);
  }

  function removeRow(ri: number) {
    if (rows.length <= 1) return;
    const nextRows = rows.filter((_, i) => i !== ri);
    setRows(nextRows);
    emit(nextRows, columns);
  }

  function updateCellPoints(ri: number, ci: number, pts: number) {
    const clamped = Math.max(0, Math.min(100, Math.round(pts) || 0));
    const nextRows = rows.map((r, i) =>
      i === ri
        ? { ...r, cellPoints: r.cellPoints.map((p, j) => (j === ci ? clamped : p)) }
        : r
    );
    setRows(nextRows);
    emit(nextRows, columns);
  }

  function updateCellDescription(ri: number, ci: number, description: string) {
    const nextRows = rows.map((r, i) =>
      i === ri
        ? {
            ...r,
            descriptions: r.descriptions.map((d, j) =>
              j === ci ? description : d
            ),
          }
        : r
    );
    setRows(nextRows);
    emit(nextRows, columns);
  }

  function updateDimensionName(ri: number, name: string) {
    const nextRows = rows.map((r, i) => (i === ri ? { ...r, name } : r));
    setRows(nextRows);
    emit(nextRows, columns);
  }

  function updateMaxPoints(ri: number, points: number) {
    const clamped = Math.max(1, Math.min(100, Math.round(points) || 1));
    const nextRows = rows.map((r, i) =>
      i === ri
        ? { ...r, maxPoints: clamped, cellPoints: defaultCellPoints(clamped, columns.length) }
        : r
    );
    setRows(nextRows);
    emit(nextRows, columns);
  }

  const colCount = columns.length;

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Rubric</CardTitle>
        <Button type="button" variant="outline" size="sm" className="h-7 text-xs px-2" onClick={addRow}>
          + Row
        </Button>
      </CardHeader>
      <CardContent className="px-3 pb-3 pt-0">
        <div
          className="grid border border-slate-300 rounded text-xs [word-break:break-word]"
          style={{
            gridTemplateColumns: `minmax(100px, 1.2fr) repeat(${colCount}, 1fr)${rows.length > 1 ? " 24px" : ""}`,
          }}
        >
          {/* Header row */}
          <div className="border-b border-r border-slate-300 px-2 py-1.5 bg-slate-50 font-medium text-slate-600 flex items-center">
            Criteria
          </div>
          {columns.map((col, ci) => (
            <div
              key={ci}
              className={`border-b border-slate-300 px-1 py-1 bg-slate-50 ${ci < colCount - 1 ? "border-r" : ""}`}
            >
              <span className="text-xs font-medium text-slate-700">{col.label}</span>
            </div>
          ))}
          {rows.length > 1 && <div className="border-b border-slate-300 bg-slate-50" />}

          {/* Data rows */}
          {rows.map((row, ri) => {
            const isLast = ri === rows.length - 1;
            const borderB = isLast ? "" : "border-b border-slate-200";
            return (
              <div key={ri} className="contents">
                {/* Criteria name + max pts */}
                <div className={`border-r border-slate-300 px-2 py-1.5 flex flex-col gap-0.5 ${borderB}`}>
                  <input
                    value={row.name}
                    onChange={(e) => updateDimensionName(ri, e.target.value)}
                    placeholder="Criteria name"
                    className="w-full bg-transparent text-xs font-medium text-slate-800 outline-none placeholder:text-slate-300"
                  />
                  <div className="flex items-center gap-0.5 text-[10px] text-slate-400">
                    <span>max</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={row.maxPoints}
                      onChange={(e) => updateMaxPoints(ri, parseInt(e.target.value, 10))}
                      onFocus={(e) => e.target.select()}
                      className="w-8 bg-transparent outline-none text-slate-500 text-[10px] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <span>pts</span>
                  </div>
                </div>

                {/* Level cells */}
                {columns.map((_, ci) => (
                  <div
                    key={ci}
                    className={`px-1 py-1 flex flex-col gap-0.5 ${borderB} ${ci < colCount - 1 ? "border-r border-slate-200" : ""}`}
                  >
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={row.cellPoints[ci]}
                      onChange={(e) => updateCellPoints(ri, ci, parseInt(e.target.value, 10))}
                      onFocus={(e) => e.target.select()}
                      className="w-10 bg-transparent outline-none text-[10px] font-medium text-slate-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      title="Points for this level"
                    />
                    <AutoTextarea
                      value={row.descriptions[ci] ?? ""}
                      onChange={(e) => updateCellDescription(ri, ci, e.target.value)}
                      placeholder="Empty = excluded"
                      className="w-full bg-transparent outline-none resize-none text-[11px] text-slate-700 placeholder:text-slate-300 leading-tight overflow-hidden break-words"
                    />
                  </div>
                ))}

                {/* Delete row */}
                {rows.length > 1 && (
                  <div className={`flex items-start justify-center pt-1.5 ${borderB}`}>
                    <button
                      type="button"
                      onClick={() => removeRow(ri)}
                      className="text-slate-300 hover:text-red-500 leading-none text-xs"
                      title="Remove row"
                    >
                      &times;
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
