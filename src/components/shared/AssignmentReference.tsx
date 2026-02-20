"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RubricDimension } from "@/types";

interface AssignmentReferenceProps {
  title: string;
  description: string;
  constraints?: string | null;
  rubric: RubricDimension[];
  outputWeight?: number;
  effortWeight?: number;
}

export function AssignmentReference({
  title,
  description,
  constraints,
  rubric,
  outputWeight,
  effortWeight,
}: AssignmentReferenceProps) {
  const totalRubricPoints = rubric.reduce((sum, item) => sum + item.maxPoints, 0);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600 whitespace-pre-wrap">{description}</p>
      </div>

      {(outputWeight !== undefined || effortWeight !== undefined) && (
        <div className="flex items-center gap-2 flex-wrap">
          {outputWeight !== undefined && (
            <Badge variant="outline" className="text-slate-700">
              Output {outputWeight}%
            </Badge>
          )}
          {effortWeight !== undefined && (
            <Badge variant="outline" className="text-slate-700">
              Effort {effortWeight}%
            </Badge>
          )}
        </div>
      )}

      {constraints && (
        <Card className="border-amber-200 bg-amber-50/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-amber-800">Submission Constraints</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-900 whitespace-pre-wrap">{constraints}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-slate-800">
            Rubric Overview ({rubric.length} dimensions, {totalRubricPoints} pts total)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rubric.map((dimension) => (
            <div key={dimension.dimension} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-slate-900">{dimension.dimension}</p>
                <span className="text-xs font-medium text-slate-600 bg-slate-100 rounded px-2 py-1 shrink-0">
                  {dimension.maxPoints} pts
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{dimension.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
