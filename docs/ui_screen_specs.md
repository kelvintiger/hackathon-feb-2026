# Knowl — UI Screen Specifications

## Design Principles
- **Dense but not cluttered.** Show data, not chrome. Use cards and tables, not big hero sections.
- **Demo-first.** Every screen should be impressive on a projector at 125% zoom.
- **Consistent.** Use shadcn/ui components everywhere. No custom one-off styles.
- **Dark sidebar, light content.** Slate-900 sidebar, white main area. Accent: blue-600.

## Color Palette (Tailwind)
| Usage | Color | Tailwind Class |
|-------|-------|---------------|
| Sidebar bg | Dark slate | `bg-slate-900` |
| Sidebar text | White | `text-white` |
| Main bg | White | `bg-white` |
| Card bg | Light gray | `bg-slate-50` |
| Primary action | Blue | `bg-blue-600 hover:bg-blue-700` |
| Success/positive | Green | `text-green-600` |
| Warning/flag | Amber | `text-amber-600` |
| Danger/low score | Red | `text-red-600` |
| Muted text | Gray | `text-slate-500` |

---

## Screen 1: Landing Page / Role Switcher

```
┌─────────────────────────────────────────────────┐
│                    KNOWL                         │
│          Skill is process + output               │
│                                                  │
│    ┌──────────────┐    ┌──────────────┐         │
│    │   I'm a      │    │   I'm a      │         │
│    │   TESTER     │    │   LEARNER    │         │
│    │   (Teacher,  │    │   (Student,  │         │
│    │    Manager)  │    │    Worker)   │         │
│    └──────────────┘    └──────────────┘         │
│                                                  │
│    Demo accounts:  Prof. Martinez │ Alice │ Bob  │
└─────────────────────────────────────────────────┘
```

**Notes:**
- Role switcher is also available in the header at all times
- Clicking a role + user redirects to the appropriate dashboard
- For hackathon: show demo user buttons for quick switching

---

## Screen 2: Tester — Assignment List

```
┌──────────┬──────────────────────────────────────┐
│ SIDEBAR  │  My Assignments                      │
│          │                                       │
│ Assign-  │  ┌─────────────────────────────────┐ │
│  ments   │  │ AP Writing: Should AI be used... │ │
│ Review   │  │ WRITING │ 3 submissions │ Coach  │ │
│  Queue   │  │ Output: 60%  Effort: 40%        │ │
│          │  └─────────────────────────────────┘ │
│          │                                       │
│          │  ┌─────────────────────────────────┐ │
│          │  │ Coding: Array Manipulation       │ │
│          │  │ CODING │ 2 submissions │ Coach   │ │
│          │  │ Output: 50%  Effort: 50%        │ │
│          │  └─────────────────────────────────┘ │
│          │                                       │
│          │  [+ New Assignment]                   │
└──────────┴──────────────────────────────────────┘
```

---

## Screen 3: Tester — Create Assignment

```
┌──────────┬──────────────────────────────────────┐
│ SIDEBAR  │  Create Assignment                    │
│          │                                       │
│          │  Title: [________________________]    │
│          │  Type:  [Writing ▾]                   │
│          │                                       │
│          │  Description:                         │
│          │  [________________________________]   │
│          │  [________________________________]   │
│          │                                       │
│          │  Rubric Template: [AP Writing ▾]      │
│          │  ┌──────────────────────────────┐     │
│          │  │ Thesis & Argument    [5] pts │     │
│          │  │ Evidence & Support   [5] pts │     │
│          │  │ Organization         [5] pts │     │
│          │  │ Style & Voice        [5] pts │     │
│          │  └──────────────────────────────┘     │
│          │                                       │
│          │  AI Mode: [Coach ▾]                   │
│          │                                       │
│          │  Weights:                             │
│          │  Output [====60%====]                  │
│          │  Effort [===40%===]                    │
│          │                                       │
│          │  [Create Assignment]                   │
└──────────┴──────────────────────────────────────┘
```

---

## Screen 4: Learner — Workspace (Writing)

```
┌──────────┬───────────────────────┬──────────────┐
│ DRAFTS   │  EDITOR               │  AI COACH    │
│          │                       │              │
│ Draft 0  │  # My Essay           │  ┌────────┐  │
│  10:30am │                       │  │Critique│  │
│          │  The integration of   │  │Gaps    │  │
│ Draft 1  │  artificial intelli-  │  │Improve │  │
│  10:45am │  gence into K-12      │  │Explain │  │
│          │  classrooms repre-    │  └────────┘  │
│ ●AutoSv  │  sents one of the     │              │
│  10:52am │  most consequential   │  You: Can you│
│          │  shifts in education  │  critique my │
│          │  since the advent of  │  thesis?     │
│          │  the internet...      │              │
│          │                       │  AI: Your    │
│          │                       │  thesis is   │
│          │                       │  too vague...│
│          │                       │              │
│──────────│                       │  [Type msg]  │
│[Save ✓]  │                       │  [Send]      │
│[Submit]  │                       │              │
└──────────┴───────────────────────┴──────────────┘
```

**Layout:** Three columns — Drafts sidebar (200px) | Editor (flex-1) | AI Coach (350px)
**Key interactions:**
- "Save Checkpoint" button creates a manual draft
- Draft sidebar shows list of checkpoints with timestamps
- Clicking a past draft shows read-only comparison
- AI Coach has 4 guided buttons + free text input
- Submit button opens reflection modal

---

## Screen 5: Learner — Workspace (Coding)

```
┌──────────┬───────────────────────┬──────────────┐
│ DRAFTS   │  CODE EDITOR          │  AI COACH    │
│          │                       │              │
│ Draft 0  │  function remove-     │  ┌────────┐  │
│ Draft 1  │    Duplicates(arr) {  │  │Explain │  │
│          │    if (!Array.is...   │  │Tests   │  │
│          │    return [...new     │  │Debug   │  │
│          │      Set(arr)];       │  │Improve │  │
│          │  }                    │  └────────┘  │
│          │                       │              │
│          │  // Tests             │  [chat area] │
│          │  console.assert(      │              │
│          │                       │              │
│──────────│───────────────────────│              │
│ TESTS    │  ✓ removeDupes basic  │              │
│ [Run ▶]  │  ✓ removeDupes empty  │              │
│          │  ✗ flattenDeep nested │              │
│[Save ✓]  │  ✓ groupBy basic      │              │
│[Submit]  │                       │              │
└──────────┴───────────────────────┴──────────────┘
```

**Notes:**
- Monaco editor with syntax highlighting
- Test panel below editor shows pass/fail results
- "Run Tests" button hits POST /api/code/run
- AI Coach guided buttons change: Explain, Suggest Tests, Debug, Improve

---

## Screen 6: Tester — Review Queue

```
┌──────────┬───────────────────────────────────────────────────────┐
│ SIDEBAR  │  Review Queue                        [Filter ▾]      │
│          │                                                       │
│ Assign-  │  ┌───────┬────────┬───────┬───────┬──────┬────────┐  │
│  ments   │  │Learner│Assign. │Output │Effort │Conf. │Status  │  │
│ Review ● │  ├───────┼────────┼───────┼───────┼──────┼────────┤  │
│  Queue   │  │Alice  │AP Writ.│15/20  │30/40  │ 82%  │Reviewed│  │
│          │  │Bob    │AP Writ.│ 9/20  │13/40  │ 71%  │Pending │  │
│          │  │Alice  │Coding  │16/20  │28/40  │ 78%  │Pending │  │
│          │  │Carol  │Coding  │12/20  │22/40  │ 65%  │Pending │  │
│          │  └───────┴────────┴───────┴───────┴──────┴────────┘  │
│          │                                                       │
│          │  ● = 3 unreviewed                                     │
└──────────┴───────────────────────────────────────────────────────┘
```

**Notes:**
- Clicking a row opens the split-view grader
- Color-code confidence: green (>80%), amber (60-80%), red (<60%)
- Badge on sidebar shows count of unreviewed submissions

---

## Screen 7: Tester — Split-View Grader (KEY DEMO SCREEN)

```
┌────────────────────┬──────────────────┬─────────────────────┐
│  FINAL ARTIFACT    │  RECEIPTS        │  SCORING            │
│                    │                  │                     │
│  Alice Chen        │  [Rubric Delta]  │  OUTPUT SCORE       │
│  AP Writing        │  [Prompt Trace]  │                     │
│  Submitted 11:15am │  [Diffs]         │  Thesis     [4] /5  │
│                    │                  │  Evidence   [3▾]/5  │
│  ─────────────     │  ▼ Rubric Delta  │  Organize   [4] /5  │
│  The integration   │  Thesis:  2 → 4  │  Style      [3] /5  │
│  of artificial     │  Evid:    1 → 4  │  ────────────────   │
│  intelligence into │  Org:     2 → 4  │  Total: 14/20       │
│  K-12 classrooms   │  Style:   2 → 3  │                     │
│  represents one of │                  │  Note: [Evidence    │
│  the most...       │  ▼ Prompt Trace  │  source quality     │
│                    │  10:32 Critique  │  is weak...]        │
│  [scrollable]      │  10:38 Gaps      │                     │
│                    │  10:45 Structure │  ─────────────────  │
│                    │  10:51 Custom    │  EFFORT SCORE       │
│                    │                  │  Rubric Imp  [9]/10 │
│                    │  ▼ Diff Summary  │  Revisions   [7]/10 │
│                    │  5 checkpoints   │  AI Usage    [8]/10 │
│                    │  3 meaningful    │  Reflection  [6]/10 │
│                    │  revisions       │  ────────────────   │
│                    │                  │  Total: 30/40       │
│                    │  ▼ Reflection    │                     │
│                    │  "I learned that │  ═════════════════  │
│                    │  my thesis..."   │  WEIGHTED: 75/100   │
│                    │                  │                     │
│                    │                  │  FEEDBACK            │
│                    │                  │  Strengths: [____]  │
│                    │                  │  Improve:   [____]  │
│                    │                  │  Drill: [evidence▾] │
│                    │                  │                     │
│                    │                  │  [Confirm & Submit] │
└────────────────────┴──────────────────┴─────────────────────┘
```

**Layout:** Three equal-ish columns, scrollable independently
**Key interactions:**
- Receipts panel has collapsible sections (Rubric Delta, Prompt Trace, Diffs, Reflection)
- Rubric Delta shows a bar chart with before/after colors
- Scoring controls: dropdown or slider per dimension, note field
- Weighted final score updates live as tester adjusts
- "Confirm & Submit" saves everything and marks as reviewed

---

## Screen 8: Learner — Dashboard

```
┌──────────┬───────────────────────────────────────────────────┐
│ SIDEBAR  │  My Dashboard                                     │
│          │                                                    │
│ Assign.  │  ┌─────────────────────────────────────────────┐  │
│ Dash-    │  │            SKILL MAP                        │  │
│  board   │  │          Thesis: 4                          │  │
│ Submit.  │  │      Style ╱    ╲ Evidence                  │  │
│          │  │          3 │    │ 3                          │  │
│          │  │      Org ──┼────┼── (radar chart)           │  │
│          │  │            4                                 │  │
│          │  └─────────────────────────────────────────────┘  │
│          │                                                    │
│          │  TOP 3 FOCUS AREAS                                │
│          │  ┌───────────────────────────────────────────┐    │
│          │  │ 1. Evidence & Support (3/5)               │    │
│          │  │    Action: Seek peer-reviewed sources      │    │
│          │  │    "...Khan Academy reference lacks..."    │    │
│          │  │    [Practice Drill: Evidence]              │    │
│          │  ├───────────────────────────────────────────┤    │
│          │  │ 2. Style & Voice (3/5)                    │    │
│          │  │    Action: Vary sentence openings          │    │
│          │  │    "Some sentences are formulaic..."       │    │
│          │  │    [Practice Drill: Style]                 │    │
│          │  ├───────────────────────────────────────────┤    │
│          │  │ 3. Thesis & Argument (4/5)                │    │
│          │  │    Action: Add more nuance to position     │    │
│          │  │    [Practice Drill: Thesis]                │    │
│          │  └───────────────────────────────────────────┘    │
│          │                                                    │
│          │  HIGHLIGHT REEL                                    │
│          │  ⭐ Most improved: Thesis (+2 from Draft 0)        │
│          │  ⭐ Best revision: Draft 0 → Draft 1 thesis rewrite│
│          │  ⭐ Most helpful AI type: Critique                  │
│          │                                                    │
│          │  PERCENTILE                                        │
│          │  ┌──────────────────────────────────────┐         │
│          │  │ Overall: 83rd │ Output: 83rd │ Effort: 100th │ │
│          │  │                                      │         │
│          │  │ ░░░░░▓▓▓▓▓▓▓▓████  ▲ You are here   │         │
│          │  │ 0   25   50   75  100                │         │
│          │  └──────────────────────────────────────┘         │
└──────────┴───────────────────────────────────────────────────┘
```

**Notes:**
- Radar chart: use recharts RadarChart component
- Focus areas computed from lowest-scoring dimensions
- Each focus area has an actionable recommendation and excerpt from feedback
- Drill button opens AI coach with a pre-filled practice prompt
- Percentile histogram: simple bar chart with learner position highlighted
- All percentiles are private — learner only sees their own position

---

## Screen 9: Submit Dialog (Modal)

```
┌───────────────────────────────────────┐
│        Submit Your Work               │
│                                       │
│  Before submitting, reflect on your   │
│  process:                             │
│                                       │
│  What did you learn while working     │
│  on this assignment? What would you   │
│  do differently next time?            │
│                                       │
│  ┌─────────────────────────────────┐  │
│  │                                 │  │
│  │  [Reflection textarea]          │  │
│  │                                 │  │
│  └─────────────────────────────────┘  │
│                                       │
│  ⚠ This action is final. Your last    │
│    saved checkpoint will be your      │
│    final submission.                  │
│                                       │
│       [Cancel]  [Submit Final Work]   │
└───────────────────────────────────────┘
```

---

## Responsive Notes

- **Minimum width:** 1024px (laptop screens and projectors)
- **No mobile layout needed** — this is a desktop web app for hackathon demo
- **Projector-friendly:** All text should be readable at 125% zoom. Use `text-base` (16px) minimum for body text, `text-lg` for headings.
