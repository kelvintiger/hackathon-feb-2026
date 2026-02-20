# Knowl — Skeleton Execution Guide

> **Goal:** Build the thinnest vertical slice that proves the full demo loop end-to-end, then hand off to two engineers for parallel buildout.

---

## 1. Architecture Overview

```
Browser (Next.js App Router)
  ├── Tester pages   ──┐
  ├── Learner pages   ──┼── fetch() ──► Next.js API Routes ──► Prisma ──► SQLite
  └── Role switcher   ──┘                    │
                                             ├── Anthropic Claude API (AI coach + scoring)
                                             └── (optional) VM code runner for JS tests
```

**Single repo. Single process. No microservices. No queues. No WebSockets.**

The app is a standard Next.js 14 App Router project. API routes live alongside pages. Prisma talks to SQLite locally. Claude API calls are direct `await` calls inside route handlers. Scoring runs synchronously on submit (fast enough for demo with seed data fallback).

---

## 2. Folder & File Structure

Every file below must exist for the skeleton to be "hand-off ready." Files marked `(stub)` contain a minimal placeholder that renders or returns a valid response.

```
knowl/
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
│
├── prisma/
│   ├── schema.prisma              # Full schema (copy from data_model.md)
│   └── seed.ts                    # Demo data (copy from seed_data.md)
│
├── src/
│   ├── app/
│   │   ├── globals.css            # Tailwind base + custom vars
│   │   ├── layout.tsx             # Root layout: sidebar + header + role context
│   │   ├── page.tsx               # Landing: role picker (Tester/Learner quick-select)
│   │   │
│   │   ├── tester/
│   │   │   ├── layout.tsx                     # Tester shell (sidebar links)
│   │   │   ├── assignments/
│   │   │   │   ├── page.tsx                   # List assignments
│   │   │   │   └── new/page.tsx               # Create assignment form
│   │   │   └── review/
│   │   │       ├── page.tsx                   # Review queue table
│   │   │       └── [sessionId]/page.tsx       # Split-view grader
│   │   │
│   │   ├── learner/
│   │   │   ├── layout.tsx                     # Learner shell (sidebar links)
│   │   │   ├── assignments/page.tsx           # Browse available assignments
│   │   │   ├── workspace/
│   │   │   │   └── [sessionId]/page.tsx       # Writing/Coding workspace
│   │   │   ├── dashboard/page.tsx             # Skill map + focus areas + drills
│   │   │   └── submissions/page.tsx           # Past submissions (stub)
│   │   │
│   │   └── api/
│   │       ├── assignments/
│   │       │   ├── route.ts                   # GET list, POST create
│   │       │   └── [id]/route.ts              # GET detail
│   │       ├── sessions/
│   │       │   ├── route.ts                   # POST create session
│   │       │   └── [id]/
│   │       │       ├── route.ts               # GET session detail
│   │       │       ├── submit/route.ts        # POST submit
│   │       │       └── drafts/route.ts        # GET drafts for session
│   │       ├── drafts/
│   │       │   └── route.ts                   # POST save draft
│   │       ├── ai/
│   │       │   └── coach/route.ts             # POST AI coach chat
│   │       ├── scoring/
│   │       │   ├── generate/route.ts          # POST generate suggested scores
│   │       │   └── human/route.ts             # POST save human scores
│   │       ├── feedback/
│   │       │   └── route.ts                   # POST save feedback
│   │       ├── tester/
│   │       │   ├── queue/route.ts             # GET review queue
│   │       │   └── review/
│   │       │       └── [sessionId]/
│   │       │           ├── route.ts           # GET full review data
│   │       │           └── complete/route.ts  # POST mark reviewed
│   │       └── learner/
│   │           ├── dashboard/route.ts         # GET dashboard data
│   │           └── percentiles/
│   │               └── [assignmentId]/route.ts # GET percentiles
│   │
│   ├── components/
│   │   ├── ui/                    # shadcn/ui (auto-generated via CLI)
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx        # Nav sidebar (role-aware links)
│   │   │   ├── Header.tsx         # Top bar with role switcher
│   │   │   └── RoleSwitcher.tsx   # User/role picker dropdown
│   │   ├── workspace/
│   │   │   ├── WritingEditor.tsx  # Textarea or Tiptap editor
│   │   │   ├── CodeEditor.tsx     # Monaco editor wrapper (stub)
│   │   │   ├── DraftSidebar.tsx   # Draft checkpoint list
│   │   │   ├── AiCoachPanel.tsx   # Chat panel + guided buttons
│   │   │   └── SubmitDialog.tsx   # Submit + reflection modal
│   │   ├── scoring/
│   │   │   ├── ReceiptsView.tsx       # Collapsible receipts sections
│   │   │   ├── RubricDeltaChart.tsx   # Before/after bar chart
│   │   │   ├── PromptTraceTimeline.tsx # Timestamped AI interactions
│   │   │   └── ManualScoringPanel.tsx # Per-dimension score controls
│   │   ├── dashboard/
│   │   │   ├── SkillMap.tsx           # Radar chart (recharts)
│   │   │   ├── FocusAreas.tsx         # Top 3 focus cards
│   │   │   ├── DrillCards.tsx         # Practice drill buttons
│   │   │   ├── HighlightReel.tsx      # Best moments
│   │   │   ├── PercentileCard.tsx     # Percentile display
│   │   │   └── CohortHistogram.tsx    # Distribution bar chart
│   │   └── shared/
│   │       └── LoadingSkeleton.tsx     # Generic loading state
│   │
│   ├── lib/
│   │   ├── db.ts                  # Prisma client singleton
│   │   ├── claude.ts              # Anthropic SDK wrapper (sendMessage helper)
│   │   ├── scoring/
│   │   │   ├── output-scorer.ts   # Prompt + parse for output scoring
│   │   │   ├── effort-scorer.ts   # Diff analysis + effort scoring
│   │   │   ├── receipts.ts        # Receipt JSON builder
│   │   │   └── percentiles.ts     # Percentile rank computation
│   │   └── utils.ts               # Shared helpers (cn, formatDate, etc.)
│   │
│   └── types/
│       └── index.ts               # Shared TS types for API shapes
│
└── public/
    └── knowl-logo.svg             # Logo placeholder
```

---

## 3. Data Model

Use the Prisma schema exactly as defined in `/docs/data_model.md`. No changes needed for the skeleton. Key models:

| Model | Purpose | Critical fields |
|-------|---------|----------------|
| `User` | Tester or Learner | `id`, `name`, `role` |
| `Assignment` | Task definition + rubric | `title`, `type`, `rubric` (JSON), `outputWeight`, `effortWeight` |
| `Session` | One learner attempt | `assignmentId`, `learnerId`, `status` |
| `Draft` | Content checkpoint | `sessionId`, `version`, `content` |
| `AiInteraction` | AI coach exchange | `sessionId`, `prompt`, `response`, `promptType` |
| `SuggestedScore` | AI-generated scores | `sessionId`, `type` (OUTPUT/EFFORT), `dimensions` (JSON), `receipts` (JSON) |
| `HumanScore` | Tester overrides | `sessionId`, `type`, `dimensions` (JSON), `overrideReason` |
| `Feedback` | Tester feedback | `sessionId`, `strengths`, `improvements`, `drillRecommendation` |

### Seed Data

Use the full seed spec from `/docs/seed_data.md`. The seed script creates:

- **4 users:** Prof. Martinez (tester), Alice, Bob, Carol (learners)
- **2 assignments:** AP Writing, Coding Challenge
- **4 sessions:** Alice writing (REVIEWED), Bob writing (SUBMITTED), Alice coding (SUBMITTED), Carol coding (not started)
- **~12 drafts:** 3 per session showing clear Draft 0 → Final improvement arc
- **~16 AI interactions:** 4 per session with varied prompt types
- **Pre-generated scores:** Output + Effort for Alice and Bob's writing sessions
- **1 human score override:** Prof. Martinez reviewed Alice's writing (Evidence 4→3)
- **1 feedback record:** For Alice's reviewed submission

The seed data is the backbone of the demo. Pre-generated scores mean no waiting for Claude API during the demo.

---

## 4. API Contracts (Core Flows)

Full contracts are in `/docs/api_contract.md`. Below is the subset needed for the demo loop, with skeleton implementation notes.

### 4.1 Assignment Creation

```
POST /api/assignments
```
```json
// Request
{
  "title": "AP Writing: Should AI be used in classrooms?",
  "type": "WRITING",
  "rubric": [
    { "dimension": "Thesis & Argument", "description": "Clear thesis", "maxPoints": 5 }
  ],
  "aiMode": "COACH",
  "outputWeight": 60,
  "effortWeight": 40
}

// Response 201
{ "id": "clx...", "title": "...", "type": "WRITING", "createdAt": "..." }
```
**Implementation:** `prisma.assignment.create()`. Tester ID from `x-user-id` header.

### 4.2 Start Session

```
POST /api/sessions
```
```json
// Request
{ "assignmentId": "clx..." }

// Response 201
{ "id": "clx...", "assignmentId": "clx...", "status": "ACTIVE", "startedAt": "..." }
```
**Implementation:** `prisma.session.create()`. Learner ID from `x-user-id` header. Auto-create Draft 0 with empty content.

### 4.3 Save Draft

```
POST /api/drafts
```
```json
// Request
{ "sessionId": "clx...", "content": "My essay text...", "isAutoSave": false }

// Response 201
{ "id": "clx...", "version": 2, "isAutoSave": false, "createdAt": "..." }
```
**Implementation:** Count existing drafts for session to compute `version`. `prisma.draft.create()`.

### 4.4 AI Coach

```
POST /api/ai/coach
```
```json
// Request
{
  "sessionId": "clx...",
  "prompt": "Can you critique my thesis?",
  "promptType": "critique",
  "currentContent": "My essay..."
}

// Response 200
{ "id": "clx...", "response": "Your thesis is too vague...", "model": "claude-sonnet-4-6" }
```
**Implementation:** Build system prompt with assignment rubric + AI mode. Send to Claude API. Save `AiInteraction` to DB. Return response.

**Fallback:** If `ANTHROPIC_API_KEY` is not set, return a canned response from a hardcoded map keyed by `promptType`. This lets frontend dev work without an API key.

### 4.5 Submit

```
POST /api/sessions/:id/submit
```
```json
// Request
{ "reflection": "I learned that my thesis needed..." }

// Response 200
{ "id": "clx...", "status": "SUBMITTED", "submittedAt": "..." }
```
**Implementation:** Update session status to `SUBMITTED`, save reflection. Then call scoring engine (can be async or sync — for demo, sync is fine since seed data has pre-generated scores).

### 4.6 Generate Scores

```
POST /api/scoring/generate
```
```json
// Request
{ "sessionId": "clx..." }

// Response 200
{
  "output": { "dimensions": [...], "totalScore": 15.5, "confidence": 0.82 },
  "effort": { "dimensions": [...], "totalScore": 26, "confidence": 0.75 },
  "receipts": { "rubricDeltas": [...], "diffSummary": {...}, "promptTraceSummary": {...} }
}
```
**Implementation (2 strategies):**
1. **Live:** Send final draft + rubric to Claude, parse structured JSON response. Compare Draft 0 vs Final for effort.
2. **Seed fallback:** If session already has SuggestedScore records (from seed), return those directly. This is the demo-safe path.

### 4.7 Review Queue

```
GET /api/tester/queue
```
```json
// Response 200
[
  {
    "sessionId": "clx...",
    "learner": { "name": "Alice" },
    "assignment": { "title": "AP Writing..." },
    "status": "SUBMITTED",
    "suggestedOutputScore": 15.5,
    "suggestedEffortScore": 26,
    "confidence": 0.82
  }
]
```
**Implementation:** `prisma.session.findMany({ where: { status: { in: ['SUBMITTED', 'IN_REVIEW', 'REVIEWED'] } }, include: { ... } })`. Aggregate suggested scores.

### 4.8 Review Data

```
GET /api/tester/review/:sessionId
```
Returns full session with all drafts, AI interactions, suggested scores, human scores, receipts. One big include query.

### 4.9 Save Human Score

```
POST /api/scoring/human
```
```json
// Request
{
  "sessionId": "clx...",
  "type": "OUTPUT",
  "dimensions": [
    { "dimension": "Thesis", "suggestedScore": 4, "finalScore": 3, "reason": "Weak source" }
  ],
  "totalScore": 14.0,
  "overrideReason": "Adjusted evidence down"
}

// Response 201
{ "id": "clx...", "type": "OUTPUT", "totalScore": 14.0 }
```

### 4.10 Learner Dashboard

```
GET /api/learner/dashboard
```
Returns skill map, focus areas, drills, highlight reel. For the skeleton, this can return hardcoded data shaped from the seed spec. Live computation is a Stage 1 refinement.

### 4.11 Percentiles

```
GET /api/learner/percentiles/:assignmentId
```
Returns percentile rank and distribution bins. For the skeleton, compute from the 3 seed learners using simple rank math.

---

## 5. UI Screens — Minimal Happy Path

Each screen below needs to work for the 7-minute demo. Everything else is a stub.

### Screen 1: Landing Page (`/`)
- Two big cards: "I'm a Tester" / "I'm a Learner"
- Quick-select demo accounts: Prof. Martinez, Alice, Bob
- Clicking sets a cookie/localStorage `userId` and `role`, redirects to appropriate dashboard

### Screen 2: Tester — Assignment List (`/tester/assignments`)
- Card list of assignments from `GET /api/assignments`
- "+ New Assignment" button links to `/tester/assignments/new`
- Each card shows title, type badge, submission count, weights

### Screen 3: Tester — Create Assignment (`/tester/assignments/new`)
- Form: title, type dropdown (Writing/Coding), description textarea
- Rubric template auto-fill when type selected (hardcoded templates)
- AI mode dropdown, output/effort weight slider
- Submit → `POST /api/assignments` → redirect to list

### Screen 4: Learner — Workspace (`/learner/workspace/[sessionId]`)
- **Three-column layout:** Draft sidebar (200px) | Editor (flex-1) | AI Coach (350px)
- **Editor:** `<textarea>` for writing (upgrade to Tiptap later). Monaco for coding (dynamic import).
- **Draft sidebar:** List of checkpoints with timestamps. "Save Checkpoint" button. Click past draft to view read-only.
- **AI Coach:** Chat bubbles. 4 guided buttons (Critique, Find Gaps, Improve Structure, Explain). Free text input. Sends to `POST /api/ai/coach`.
- **Submit button** opens `SubmitDialog` modal with reflection textarea.

### Screen 5: Tester — Review Queue (`/tester/review`)
- Table: Learner | Assignment | Output Score | Effort Score | Confidence | Status
- Click row → navigate to `/tester/review/[sessionId]`

### Screen 6: Tester — Split-View Grader (`/tester/review/[sessionId]`)
- **Three-column layout:** Final Artifact | Receipts | Scoring Controls
- **Left:** Scrollable final draft content
- **Center:** Collapsible sections — Rubric Delta Chart (bar chart), Prompt Trace (timestamped list), Diff Summary (stats), Reflection excerpt
- **Right:** Per-dimension score dropdowns (1-5) with note fields. Output section and Effort section. Live-updating weighted total. Feedback form (2 strengths, 2 improvements, drill dropdown). "Confirm & Complete Review" button.

### Screen 7: Learner — Dashboard (`/learner/dashboard`)
- Skill Map radar chart (recharts `RadarChart`)
- Top 3 Focus Areas as cards with action text and excerpt
- Drill buttons (link back to AI coach with pre-filled prompt)
- Highlight Reel (most improved, best revision, most helpful prompt type)
- Percentile card + cohort histogram bar chart

### Stubs (render placeholder only)
- `/learner/submissions` — "Your past submissions will appear here"
- `/learner/assignments` — list of available assignments (can just link to workspace)

---

## 6. Prioritization

### Critical (demo breaks without these)
1. Project scaffold: Next.js + Prisma + Tailwind + shadcn/ui
2. Prisma schema + migration + seed data
3. Role switcher (mock auth via localStorage)
4. App shell: sidebar, header, routing
5. `POST /api/assignments` + create assignment form
6. `POST /api/sessions` + `POST /api/drafts` + workspace editor
7. `POST /api/ai/coach` with Claude integration (+ canned fallback)
8. `POST /api/sessions/:id/submit` + submit dialog
9. `POST /api/scoring/generate` (seed data fallback path)
10. `GET /api/tester/queue` + review queue page
11. `GET /api/tester/review/:sessionId` + split-view grader
12. `POST /api/scoring/human` + manual scoring panel
13. `GET /api/learner/dashboard` + dashboard with skill map + focus areas

### Should Have (makes demo significantly better)
14. Receipts visualization (rubric delta chart, prompt trace timeline)
15. Percentile card + cohort histogram
16. Drill cards linking to AI coach
17. Highlight reel on dashboard
18. Coding workspace with Monaco editor
19. Feedback form on grader page
20. `POST /api/tester/review/:sessionId/complete` mark reviewed

### Nice to Have (cut if time is short)
21. Code runner (`POST /api/code/run`)
22. Autosave (every 60s)
23. Section-level tagging on AI interactions
24. Triage sorting on review queue
25. Loading skeletons on all pages
26. Oracle Cloud deployment

---

## 7. Acceptance Criteria — Skeleton "Hand-Off Ready"

The skeleton is done when all of these are true:

- [ ] `npm install && npx prisma db push && npx prisma db seed && npm run dev` works in one shot
- [ ] Landing page renders with role picker; clicking a user sets identity and redirects
- [ ] Tester can navigate to `/tester/assignments`, see seeded assignments, click "+ New" and create one
- [ ] Learner can navigate to `/learner/assignments`, click an assignment, land in workspace
- [ ] Workspace shows editor (textarea), draft sidebar, and AI coach panel
- [ ] Typing in editor and clicking "Save Checkpoint" creates a draft visible in the sidebar
- [ ] Clicking "Critique" in AI coach returns a response (canned or live Claude)
- [ ] Clicking "Submit" opens reflection dialog; confirming sets session to SUBMITTED
- [ ] Tester can see the submission in `/tester/review` queue with suggested scores (from seed)
- [ ] Clicking a row opens the split-view grader with artifact, receipts placeholder, and scoring controls
- [ ] Tester can adjust a score dimension and click "Confirm" to save
- [ ] Learner can visit `/learner/dashboard` and see a skill map chart and focus areas (from seed data)
- [ ] Shared TypeScript types exist in `src/types/index.ts` and are imported by both API routes and components
- [ ] No TypeScript errors on `npm run build`

---

## 8. Parallelization Plan

### Engineer A: Backend (Ethan)

**Owns:** `prisma/`, `src/app/api/`, `src/lib/`, `src/types/`, config files, `.env.example`

**Sequence:**
1. Scaffold Next.js project, install deps, configure Prisma + Tailwind
2. Write Prisma schema, run `db push`
3. Write seed script, run `db seed`
4. Create shared types in `src/types/index.ts`
5. Implement `src/lib/db.ts` (Prisma singleton)
6. Implement `src/lib/claude.ts` (Anthropic SDK wrapper with canned fallback)
7. Build API routes in this order:
   - `POST /api/assignments` + `GET /api/assignments`
   - `POST /api/sessions` + `GET /api/sessions/:id`
   - `POST /api/drafts` + `GET /api/sessions/:id/drafts`
   - `POST /api/ai/coach`
   - `POST /api/sessions/:id/submit`
   - `POST /api/scoring/generate`
   - `GET /api/tester/queue`
   - `GET /api/tester/review/:sessionId`
   - `POST /api/scoring/human`
   - `POST /api/feedback`
   - `POST /api/tester/review/:sessionId/complete`
   - `GET /api/learner/dashboard`
   - `GET /api/learner/percentiles/:assignmentId`
8. Implement scoring engine (`src/lib/scoring/`)

### Engineer B: Frontend (Adam)

**Owns:** `src/app/tester/`, `src/app/learner/`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/components/`, `tailwind.config.ts`, `public/`

**Sequence:**
1. Install shadcn/ui components: Button, Card, Input, Textarea, Dialog, Tabs, Table, Slider, Badge, Select, DropdownMenu
2. Build layout: `Sidebar.tsx`, `Header.tsx`, `RoleSwitcher.tsx`
3. Build root layout + landing page with role picker
4. Create all page files (with placeholder "Coming soon" content)
5. Build pages in this order:
   - Create Assignment form (`/tester/assignments/new`)
   - Assignment list (`/tester/assignments`)
   - Learner assignment browser (`/learner/assignments`)
   - Workspace page with WritingEditor + DraftSidebar + AiCoachPanel
   - SubmitDialog
   - Review Queue table (`/tester/review`)
   - Split-view grader (`/tester/review/[sessionId]`) with ReceiptsView + ManualScoringPanel
   - Learner Dashboard with SkillMap + FocusAreas + DrillCards
   - PercentileCard + CohortHistogram

### Boundary Rules (Conflict Prevention)

| File/Directory | Owner | Other person's rule |
|---|---|---|
| `prisma/` | Ethan | Adam never touches |
| `src/app/api/` | Ethan | Adam never touches |
| `src/lib/` | Ethan | Adam never touches |
| `src/components/` | Adam | Ethan never touches |
| `src/app/tester/` | Adam | Ethan never touches |
| `src/app/learner/` | Adam | Ethan never touches |
| `src/app/layout.tsx` | Adam | Ethan requests changes via message |
| `src/app/page.tsx` | Adam | Ethan requests changes via message |
| `src/types/index.ts` | **Shared** | Ethan defines API types; Adam defines UI-only types. Coordinate before editing. |
| `package.json` | **Shared** | Ethan adds backend deps; Adam adds frontend deps. Never at the same time. |
| `tailwind.config.ts` | Adam | Ethan never touches |

### When They Connect

Both engineers can work independently because:
- Ethan's API routes return JSON. Adam builds UI that calls those endpoints.
- Before APIs are ready, Adam uses **mock data** (hardcoded JSON in components or a `/src/lib/mock-data.ts` file).
- Before UI is ready, Ethan tests APIs with `curl` or Prisma Studio.

---

## 9. Merge & Branching Plan

### Branch Strategy

```
main ────────────────────────────────────────────── (always works)
  ├── ethan/scaffold         (project init, Prisma, seed)
  ├── adam/ui-shell           (layout, routing, shadcn)
  │
  │   ── IC-0: Both merge to main ──
  │
  ├── ethan/api-core         (assignments, sessions, drafts, AI coach)
  ├── adam/workspace          (editor, draft sidebar, AI panel, submit)
  │
  │   ── IC-1a: Both merge, test workspace → API ──
  │
  ├── ethan/scoring-engine   (scoring, review queue, human scores, dashboard API)
  ├── adam/tester-dashboard   (review queue, split-view grader, scoring panel)
  │
  │   ── IC-1b: Both merge, test full loop ──
  │
  ├── ethan/polish-api       (edge cases, error handling, caching)
  ├── adam/learner-dashboard  (skill map, focus areas, percentiles, drills)
  │
  │   ── IC-2: Final merge, demo rehearsal ──
  └── (optional) ethan/oracle-deploy
```

### PR Cadence
- **Every 2-4 hours**, merge a working branch to main via PR.
- Self-merge is fine (hackathon speed). No formal review.
- Ping the other person on merge so they pull.
- Rebase on main before creating PR.

### Integration Checkpoints

| Checkpoint | Trigger | Verify |
|---|---|---|
| **IC-0** | Both finish scaffold/shell | `npm run dev` works, seed data loads, all routes render placeholders |
| **IC-1a** | Workspace + API-core done | Can write in editor → save draft → chat with AI coach → see draft in sidebar |
| **IC-1b** | Scoring + tester dashboard done | Full loop: create assignment → write → submit → see in queue → review → override |
| **IC-2** | Dashboard + polish done | Run 7-minute demo script end-to-end without errors |

---

## 10. Local Dev Instructions

### Initial Setup

```bash
# 1. Clone and install
git clone <repo-url>
cd knowl
npm install

# 2. Create env file
cp .env.example .env
# Edit .env:
#   DATABASE_URL="file:./dev.db"
#   ANTHROPIC_API_KEY="sk-ant-..."   (optional — canned fallback works without it)
#   NEXT_PUBLIC_APP_URL="http://localhost:3000"

# 3. Initialize database
npx prisma db push      # Create tables from schema
npx prisma db seed       # Load demo data

# 4. Start dev server
npm run dev              # http://localhost:3000
```

### Daily Workflow

```bash
git pull origin main                    # Always start fresh
npm install                             # In case deps changed
npx prisma db push                      # In case schema changed
npm run dev                             # Start working
```

### Useful Commands

```bash
npx prisma studio                       # Visual DB browser at :5555
npx prisma db push --force-reset        # Nuke and recreate DB
npx prisma db seed                       # Re-seed after reset
npm run build                            # Check for TS errors
```

### Environment Variables

```bash
# .env.example
DATABASE_URL="file:./dev.db"
ANTHROPIC_API_KEY=""                     # Leave empty for canned AI responses
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:push": "prisma db push",
    "db:seed": "prisma db seed",
    "db:reset": "prisma db push --force-reset && prisma db seed",
    "db:studio": "prisma studio"
  }
}
```

### Key Dependencies

```
# Framework
next react react-dom

# Types
typescript @types/react @types/node

# Database
prisma @prisma/client

# AI
@anthropic-ai/sdk

# UI
tailwindcss postcss autoprefixer
@radix-ui/* (via shadcn)
class-variance-authority clsx tailwind-merge lucide-react

# Charts (for dashboard)
recharts

# Code editor (lazy-loaded)
@monaco-editor/react
```

---

## 11. Known Risks & De-Risking

| # | Risk | Impact | Mitigation |
|---|------|--------|-----------|
| 1 | **Claude API slow or rate-limited during demo** | Scoring and AI coach hang | Pre-generate all scores in seed data. AI coach has canned response fallback when `ANTHROPIC_API_KEY` is empty. Demo always uses seed data for scoring display. |
| 2 | **Scoring engine returns bad JSON from Claude** | Crash on parse | Use structured output prompts with explicit JSON schema. Wrap in try/catch. Fall back to seed scores. |
| 3 | **Monaco editor bundle too large (>2MB)** | Slow page load | Use `next/dynamic` with `ssr: false` and a loading skeleton. Only load Monaco on the coding workspace page. For writing, use a plain `<textarea>` — it's faster and sufficient. |
| 4 | **Merge conflicts on shared files** | Blocked progress | Only two shared files (`src/types/index.ts`, `package.json`). Coordinate edits via chat. One person adds deps at a time. |
| 5 | **Too many features, not enough time** | Incomplete demo | Follow the priority list ruthlessly. Cut from the bottom (Nice to Have). A working subset beats a broken superset. |
| 6 | **Prisma schema changes mid-build** | Migration headaches | Use `db push` (not `migrate`) during dev — it's idempotent. Only switch to migrations for prod. |
| 7 | **Role switcher state lost on refresh** | Confusing demo | Store `userId` and `role` in `localStorage`. Read on mount. Persist across page navigations. |
| 8 | **No API key available at start** | Can't test AI features | Canned fallback responses for every `promptType`. Frontend doesn't need to know the difference. |
| 9 | **Recharts radar chart hard to configure** | Dashboard looks bad | Have a simple fallback: a horizontal bar chart per dimension. Looks clean and is trivial to build. |
| 10 | **Demo runs over 7 minutes** | Judges lose interest | Rehearse. Cut percentiles to a 15-second flash. Skip coding workspace (just mention it). Pre-type Draft 0. |

---

## Appendix A: Shared Types (`src/types/index.ts`)

These types are the contract between frontend and backend. Both engineers import from here.

```typescript
// ---- Enums (mirror Prisma) ----
export type Role = 'TESTER' | 'LEARNER';
export type AssignmentType = 'WRITING' | 'CODING' | 'DOC';
export type AiMode = 'COACH' | 'ASSIST' | 'OPEN';
export type SessionStatus = 'ACTIVE' | 'SUBMITTED' | 'IN_REVIEW' | 'REVIEWED';
export type ScoreType = 'OUTPUT' | 'EFFORT';

// ---- Rubric ----
export interface RubricDimension {
  dimension: string;
  description: string;
  maxPoints: number;
}

// ---- API Response Types ----
export interface UserSummary {
  id: string;
  name: string;
  role: Role;
}

export interface AssignmentSummary {
  id: string;
  title: string;
  type: AssignmentType;
  tester: UserSummary;
  sessionCount: number;
  createdAt: string;
}

export interface AssignmentDetail extends AssignmentSummary {
  description: string;
  rubric: RubricDimension[];
  constraints: string | null;
  aiMode: AiMode;
  outputWeight: number;
  effortWeight: number;
}

export interface DraftSummary {
  id: string;
  version: number;
  content: string;
  isAutoSave: boolean;
  createdAt: string;
}

export interface AiInteractionSummary {
  id: string;
  prompt: string;
  response: string;
  promptType: string | null;
  activeSection: string | null;
  model: string;
  createdAt: string;
}

export interface ScoreDimension {
  dimension: string;
  score: number;
  maxScore: number;
  rationale: string;
  excerpts?: string[];
}

export interface HumanScoreDimension {
  dimension: string;
  suggestedScore: number;
  finalScore: number;
  reason: string;
}

export interface SuggestedScoreResponse {
  id: string;
  type: ScoreType;
  dimensions: ScoreDimension[];
  totalScore: number;
  confidence: number | null;
  receipts?: ReceiptsData;
}

export interface ReceiptsData {
  rubricDeltas: { dimension: string; draft0Score: number; finalScore: number; delta: number }[];
  diffSummary: { totalCheckpoints: number; meaningfulRevisions: number; linesAdded: number; linesRemoved: number };
  promptTraceSummary: { totalPrompts: number; promptTypes: Record<string, number>; learningOriented: number; directAnswer: number };
  reflectionExcerpt: string;
}

export interface ReviewQueueItem {
  sessionId: string;
  learner: UserSummary;
  assignment: { id: string; title: string; type: AssignmentType };
  status: SessionStatus;
  suggestedOutputScore: number | null;
  suggestedEffortScore: number | null;
  confidence: number | null;
  submittedAt: string;
}

export interface ReviewData {
  session: {
    id: string;
    status: SessionStatus;
    reflection: string | null;
    startedAt: string;
    submittedAt: string | null;
  };
  assignment: AssignmentDetail;
  learner: UserSummary;
  finalDraft: DraftSummary | null;
  allDrafts: DraftSummary[];
  aiInteractions: AiInteractionSummary[];
  suggestedScores: {
    output: SuggestedScoreResponse | null;
    effort: SuggestedScoreResponse | null;
  };
  humanScores: {
    output: { dimensions: HumanScoreDimension[]; totalScore: number } | null;
    effort: { dimensions: HumanScoreDimension[]; totalScore: number } | null;
  };
  receipts: ReceiptsData | null;
}

export interface DashboardData {
  skillMap: { dimension: string; score: number; maxScore: number; trend: 'up' | 'down' | 'stable' }[];
  focusAreas: { dimension: string; score: number; action: string; excerpt: string }[];
  drills: { id: string; title: string; prompt: string }[];
  highlightReel: {
    mostImproved: { dimension: string; delta: number } | null;
    bestRevision: { fromDraft: number; toDraft: number; excerpt: string } | null;
    mostHelpfulPromptType: string | null;
  };
}

export interface PercentileData {
  overall: { percentile: number; totalLearners: number };
  output: { percentile: number; totalLearners: number };
  effort: { percentile: number; totalLearners: number };
  distribution: { bins: number[]; counts: number[]; learnerBin: number };
}
```

---

## Appendix B: AI Coach System Prompt Template

```
You are an AI writing coach for an educational assignment. Your role is to help
the student improve their work through guidance, NOT by writing for them.

Assignment: {{assignment.title}}
Rubric dimensions: {{rubric dimensions as bullet list}}
AI Mode: {{aiMode}} (COACH = guidance only, no direct answers)

The student's current work:
---
{{currentContent}}
---

The student asks: {{prompt}}

Respond with specific, constructive feedback. Reference their actual text.
Keep responses under 200 words. Do not write content for them.
```

### Canned Fallback Responses

When `ANTHROPIC_API_KEY` is not set, return these based on `promptType`:

| promptType | Canned response |
|---|---|
| `critique` | "Your thesis statement needs to be more specific and debatable. Instead of a general claim, take a position that someone could reasonably disagree with. Also, your second paragraph lacks supporting evidence — consider adding a specific study or statistic." |
| `find_gaps` | "I notice your essay is missing a counterargument section. Addressing opposing views actually strengthens your position. Also, your conclusion merely restates the introduction — try adding a forward-looking statement about implications." |
| `improve_structure` | "Consider reorganizing: lead with your strongest evidence right after the thesis, then present the counterargument, then your rebuttal. This creates a stronger argumentative flow. Your current structure buries the best evidence in the middle." |
| `custom` (default) | "That's a good question. Looking at your current draft, I'd suggest focusing on making your argument more specific with concrete evidence. What specific examples or data could you add to support your main claim?" |

---

## Appendix C: Scoring Engine Prompt Template

### Output Scoring

```
Score the following student submission against the rubric below.
Return ONLY valid JSON, no other text.

Assignment: {{title}}
Rubric:
{{rubric as JSON array}}

Student's final submission:
---
{{finalDraft.content}}
---

Return this exact JSON structure:
{
  "dimensions": [
    {
      "dimension": "dimension name",
      "score": <number>,
      "maxScore": <number>,
      "rationale": "1-2 sentence explanation",
      "excerpts": ["relevant quote from submission"]
    }
  ],
  "confidence": <0-1 float>
}
```

### Effort Scoring

For the skeleton, effort scoring can be computed deterministically:
1. **Rubric improvement:** Score Draft 0 content quickly (or use a heuristic like word count + structure presence), then compare to final.
2. **Meaningful revisions:** Count drafts where diff exceeds a threshold (e.g., >50 characters changed).
3. **AI usage quality:** Count `promptType` distribution. `critique`, `find_gaps`, `improve_structure` = learning-oriented. `custom` = neutral.
4. **Reflection quality:** Word count + presence of specific improvement mentions.

This avoids a second Claude call and keeps scoring fast.
