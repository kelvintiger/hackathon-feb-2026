Changes Made — Demo Visibility Pass

Core Problem Areas Fixed

Prompt Trace Timeline (PromptTraceTimeline.tsx)
- Timestamps: text-[10px] → text-xs with monospace font
- Type badges: text-[10px] → text-xs with font-semibold
- Prompt text: text-xs → text-sm
- Score bars: h-1.5 w-8 → h-2.5 w-12 (much more visible at distance)
- Score labels now show full names (Engage, Critical, Domain, Revision) instead of single letters
- Score values: text-[9px] → text-xs with bold

Rubric Delta Chart (RubricDeltaChart.tsx)
- Progress bars: h-2 → h-4 (the biggest visual improvement — bars were nearly invisible on a
projector)
- Score labels: text-xs → text-sm font-semibold
- Dimension names: text-xs → text-sm font-semibold

Receipts View (ReceiptsView.tsx)
- Card section headers: text-[11px] → text-sm font-semibold text-slate-700
- Stat labels: text-[10px] → text-xs
- Numbers bumped from text-2xl → text-3xl
- AI Edit Trail stats & labels bumped

Rubric Scoring Card (RubricScoringCard.tsx)
- Dimension heading: text-sm → text-base
- AI Rationale text: text-xs → text-sm
- AI badge: text-[9px] → text-xs (visible marker for the AI-suggested score)
- Score buttons enlarged, removed tiny text-[9px] descriptions that were unreadable

AI Coach Panel (AiCoachPanel.tsx)
- All chat messages: text-xs → text-sm
- Input field: text-xs → text-sm
- Send button: text-[10px] → text-sm
- Score labels in inline code: bumped throughout

Effort Criterion Card (EffortCriterionCard.tsx)
- Level guide labels: text-[11px] → text-xs
- AI Analysis label: text-[11px] → text-xs font-semibold
- Evidence items: text-[11px] → text-xs
- Concept tags: text-[10px] → text-xs font-medium

Manual Scoring Panel (ManualScoringPanel.tsx)
- Section headers: text-xs → text-sm
- Dimension labels: text-xs → text-sm font-medium
- Weighted Final score: text-3xl → text-4xl
- All dropdowns enlarged

Skill Map (SkillMap.tsx)
- Radar axis labels: fontSize: 11 → fontSize: 13, fontWeight: 600
- Skill bars: h-1.5 w-20 → h-2.5 w-24
- Score text: bumped to text-sm font-semibold

Percentile Card (PercentileCard.tsx)
- Percentile numbers: text-2xl → text-3xl
- X-axis labels: fontSize: 9 → fontSize: 11
- Labels: text-xs → text-sm font-medium

Secondary Screens

Review Queue — blind mode note and "Review →" link bumped to text-sm

Tester Review Page — all section headings (text-xs uppercase) → text-sm uppercase; score display in
right sidebar bumped to text-4xl; override textareas to text-sm

Learner Submissions Page — all rubric scores, strengths/improvements, and dimension labels bumped to
text-sm

Workspace Title Bar — assignment title to text-base, type label to text-sm

Left Reference Panel — "Save Checkpoint" and "Submit Final" buttons bumped to text-sm; draft list
items to text-sm

Landing Page — feature pill text to text-sm; demo user names to text-base font-bold; user descriptions
to text-sm; avatars enlarged from w-10 h-10 to w-12 h-12

Focus Areas — dimension names to text-base font-semibold, action text to text-sm