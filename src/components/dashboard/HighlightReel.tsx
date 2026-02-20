import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { DashboardData } from "@/types";

interface HighlightReelProps {
  highlights: DashboardData["highlightReel"];
}

function HighlightRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 last:border-0">
      <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-0.5">{label}</p>
        {children}
      </div>
    </div>
  );
}

export function HighlightReel({ highlights }: HighlightReelProps) {
  const { mostImproved, bestRevision, mostHelpfulPromptType } = highlights;
  const hasAny = mostImproved || bestRevision || mostHelpfulPromptType;

  if (!hasAny) {
    return (
      <Card className="border-slate-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-900">Highlight Reel</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-slate-400 italic">Complete an assignment to see highlights.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-slate-900">Highlight Reel</CardTitle>
      </CardHeader>
      <CardContent>
        <div>
          {mostImproved && (
            <HighlightRow label="Most Improved">
              <p className="text-sm font-semibold text-slate-900">{mostImproved.dimension}</p>
              <p className="text-xs text-green-600 font-medium">+{mostImproved.delta} pts from Draft 0</p>
            </HighlightRow>
          )}
          {bestRevision && (
            <HighlightRow label="Best Revision">
              <p className="text-xs text-slate-700 font-medium">
                Draft {bestRevision.fromDraft} → Draft {bestRevision.toDraft}
              </p>
              <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{bestRevision.excerpt}</p>
            </HighlightRow>
          )}
          {/* {mostHelpfulPromptType && (
            <HighlightRow label="Most Helpful AI Prompt">
              <Badge variant="secondary" className="text-xs capitalize">
                {mostHelpfulPromptType}
              </Badge>
            </HighlightRow>
          )} */}
        </div>
      </CardContent>
    </Card>
  );
}
