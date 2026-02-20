# Knowl — Code Structure & Architecture

## Tech Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 14+ |
| Language | TypeScript | 5.x |
| Database | SQLite (dev) / PostgreSQL (prod) | - / 16 |
| ORM | Prisma | 5.x |
| UI Library | Tailwind CSS + shadcn/ui | 3.x / latest |
| AI Provider | Anthropic Claude API | claude-sonnet-4-6 |
| Code Editor | Monaco Editor (@monaco-editor/react) | latest |
| Writing Editor | Tiptap or native textarea | latest |
| Hosting (Nice to Have) | Oracle Cloud Compute VM (ARM) | Always Free — only if time permits |
| Process Manager | PM2 | latest (for Oracle deploy only) |
| Reverse Proxy | Caddy | latest (for Oracle deploy only) |

## Folder Structure

```
knowl/
├── prisma/
│   ├── schema.prisma          # Data model (see data_model.md)
│   ├── seed.ts                # Demo seed data
│   └── migrations/            # Auto-generated
│
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout: sidebar nav + role switcher
│   │   ├── page.tsx           # Landing/redirect based on role
│   │   ├── globals.css        # Tailwind imports + custom styles
│   │   │
│   │   ├── tester/
│   │   │   ├── assignments/
│   │   │   │   ├── page.tsx           # List assignments
│   │   │   │   ├── new/page.tsx       # Create assignment form
│   │   │   │   └── [id]/page.tsx      # Assignment detail
│   │   │   ├── review/
│   │   │   │   ├── page.tsx           # Review queue
│   │   │   │   └── [sessionId]/page.tsx  # Split-view grader
│   │   │   └── layout.tsx             # Tester layout wrapper
│   │   │
│   │   ├── learner/
│   │   │   ├── assignments/
│   │   │   │   └── page.tsx           # Available assignments
│   │   │   ├── workspace/
│   │   │   │   └── [sessionId]/page.tsx  # Writing/Coding workspace
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx           # Skill map + focus areas + drills
│   │   │   ├── submissions/
│   │   │   │   └── page.tsx           # Past submissions list
│   │   │   └── layout.tsx             # Learner layout wrapper
│   │   │
│   │   └── api/
│   │       ├── assignments/
│   │       │   ├── route.ts           # GET list, POST create
│   │       │   └── [id]/route.ts      # GET detail
│   │       ├── sessions/
│   │       │   ├── route.ts           # POST create
│   │       │   └── [id]/
│   │       │       ├── route.ts       # GET detail
│   │       │       ├── submit/route.ts  # POST submit
│   │       │       └── drafts/route.ts  # GET drafts list
│   │       ├── drafts/
│   │       │   └── route.ts           # POST save draft
│   │       ├── ai/
│   │       │   └── coach/route.ts     # POST chat with AI coach
│   │       ├── scoring/
│   │       │   ├── generate/route.ts  # POST generate suggested scores
│   │       │   └── human/route.ts     # POST save human scores
│   │       ├── feedback/
│   │       │   └── route.ts           # POST save feedback
│   │       ├── tester/
│   │       │   ├── queue/route.ts     # GET review queue
│   │       │   └── review/
│   │       │       └── [sessionId]/
│   │       │           ├── route.ts         # GET review data
│   │       │           └── complete/route.ts # POST mark reviewed
│   │       ├── learner/
│   │       │   ├── dashboard/route.ts       # GET dashboard data
│   │       │   └── percentiles/
│   │       │       └── [assignmentId]/route.ts  # GET percentiles
│   │       └── code/
│   │           └── run/route.ts       # POST run code + tests
│   │
│   ├── components/
│   │   ├── ui/                        # shadcn/ui components (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── table.tsx
│   │   │   ├── slider.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── badge.tsx
│   │   │   └── ...
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx            # Navigation sidebar
│   │   │   ├── Header.tsx             # Top bar with role switcher
│   │   │   └── RoleSwitcher.tsx       # Toggle tester/learner (mock auth)
│   │   ├── editors/
│   │   │   ├── WritingEditor.tsx      # Tiptap/textarea writing editor
│   │   │   └── CodeEditor.tsx         # Monaco wrapper
│   │   ├── workspace/
│   │   │   ├── DraftSidebar.tsx       # Draft checkpoint list
│   │   │   ├── AiCoachPanel.tsx       # Chat panel with guided buttons
│   │   │   └── SubmitDialog.tsx       # Submit + reflection modal
│   │   ├── scoring/
│   │   │   ├── ReceiptsView.tsx       # Rubric deltas, diffs, prompt trace
│   │   │   ├── RubricDeltaChart.tsx   # Bar chart of score changes
│   │   │   ├── PromptTraceTimeline.tsx # Timestamped AI interactions
│   │   │   └── ManualScoringPanel.tsx # Per-dimension scoring controls
│   │   ├── dashboard/
│   │   │   ├── SkillMap.tsx           # Radar chart
│   │   │   ├── FocusAreas.tsx         # Top 3 focus cards
│   │   │   ├── DrillCards.tsx         # Practice drill buttons
│   │   │   ├── HighlightReel.tsx      # Best moments
│   │   │   ├── PercentileCard.tsx     # Personal percentile display
│   │   │   └── CohortHistogram.tsx    # Distribution chart
│   │   └── shared/
│   │       ├── LoadingSkeleton.tsx     # Generic loading state
│   │       └── ErrorBoundary.tsx      # Error handling wrapper
│   │
│   ├── lib/
│   │   ├── db.ts                      # Prisma client singleton
│   │   ├── claude.ts                  # Anthropic SDK wrapper
│   │   ├── scoring/
│   │   │   ├── output-scorer.ts       # Output score generation logic
│   │   │   ├── effort-scorer.ts       # Effort score generation logic
│   │   │   ├── receipts.ts            # Receipt generation
│   │   │   └── percentiles.ts         # Percentile computation
│   │   └── utils.ts                   # Shared utilities
│   │
│   └── types/
│       └── index.ts                   # Shared TypeScript types
│
├── public/
│   └── knowl-logo.svg                 # Logo
│
├── scripts/
│   └── deploy.sh                      # Oracle deployment script
│
├── .env.example                       # Environment variable template
├── .gitignore
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Ownership Map

| Path | Owner | Notes |
|------|-------|-------|
| `prisma/` | Ethan | Schema, migrations, seed |
| `src/app/api/` | Ethan | All API routes |
| `src/lib/` | Ethan | DB client, Claude wrapper, scoring |
| `src/types/` | Shared | Coordinate on changes |
| `src/app/tester/` | Adam | Tester pages |
| `src/app/learner/` | Adam | Learner pages |
| `src/components/` | Adam | All UI components |
| `src/app/layout.tsx` | Adam | Root layout (coordinate with Ethan) |
| `scripts/` | Ethan | Deployment |
| Config files | Ethan initially | Then shared |

## Data Flow — Key User Flows

### Flow 1: Tester Creates Assignment

```
Tester → /tester/assignments/new (form)
  → POST /api/assignments
    → prisma.assignment.create()
    → Return assignment with share link
  → Redirect to /tester/assignments
```

### Flow 2: Learner Drafts with AI Coach

```
Learner → /learner/assignments (picks assignment)
  → POST /api/sessions (creates session)
  → Redirect to /learner/workspace/[sessionId]

In workspace:
  1. Type in editor
  2. Click "Save Checkpoint" → POST /api/drafts
  3. Autosave fires every 60s → POST /api/drafts (isAutoSave: true)
  4. Open AI Coach panel
  5. Click "Critique" button or type custom → POST /api/ai/coach
     → Backend sends work context + prompt to Claude API
     → Response displayed in chat
     → AiInteraction logged to DB
  6. Apply AI suggestions by editing work
  7. Save another checkpoint
```

### Flow 3: Submit

```
Learner → clicks "Submit" in workspace
  → SubmitDialog opens (reflection textarea)
  → Confirm → POST /api/sessions/[id]/submit
    → Session status → SUBMITTED
    → Trigger POST /api/scoring/generate (async)
      → Claude evaluates final vs rubric → SuggestedScore (OUTPUT)
      → Compare Draft 0 vs Final, count revisions → SuggestedScore (EFFORT)
      → Generate receipts JSON
  → Redirect to /learner/submissions
```

### Flow 4: Suggested Scoring

```
POST /api/scoring/generate
  1. Fetch session with all drafts, AI interactions, assignment rubric
  2. OUTPUT scoring:
     → Send final draft + rubric to Claude
     → "Score this work on each dimension. Return JSON with score, rationale, excerpts."
     → Parse structured response → SuggestedScore (OUTPUT)
  3. EFFORT scoring:
     → Compare Draft 0 content vs Final content (diff)
     → Score each rubric dimension on Draft 0 (quick Claude call)
     → Compute rubric deltas
     → Count meaningful revisions (diff threshold)
     → Classify AI usage patterns (learning vs direct-answer)
     → Score reflection quality
     → Combine into SuggestedScore (EFFORT)
  4. Generate receipts from scoring data
  5. Store everything in DB
```

### Flow 5: Tester Override

```
Tester → /tester/review (sees queue)
  → GET /api/tester/queue
  → Click submission → /tester/review/[sessionId]
    → GET /api/tester/review/[sessionId]
    → Split-view loads:
      Left: Final artifact (scrollable)
      Center: Receipts (rubric delta chart, diffs, prompt trace)
      Right: Scoring controls
  → Tester adjusts dimension scores
  → Tester writes rationale for overrides
  → Tester fills feedback (strengths, improvements, drill)
  → Click "Confirm & Submit"
    → POST /api/scoring/human (OUTPUT)
    → POST /api/scoring/human (EFFORT)
    → POST /api/feedback
    → POST /api/tester/review/[sessionId]/complete
  → Back to queue
```

### Flow 6: Learner Dashboard

```
Learner → /learner/dashboard
  → GET /api/learner/dashboard
    → Aggregate scores across reviewed sessions
    → Compute skill map from dimension averages
    → Pick lowest 3 dimensions → focus areas
    → Build drill recommendations
    → Find highlight reel moments
  → GET /api/learner/percentiles/[assignmentId]
    → Compute rank within cohort
    → Build distribution histogram
```

## Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Files | kebab-case | `effort-scorer.ts` |
| Components | PascalCase | `AiCoachPanel.tsx` |
| API routes | Next.js convention | `route.ts` in folder path |
| Functions | camelCase | `generateOutputScore()` |
| DB models | PascalCase | `SuggestedScore` |
| Enums | UPPER_SNAKE | `WRITING`, `COACH` |
| CSS classes | Tailwind utility | `className="flex gap-4 p-6"` |
| Types | PascalCase with suffix | `AssignmentWithTester`, `ScoreResponse` |

## Environment Variables

```bash
# Database
DATABASE_URL="file:./dev.db"                    # SQLite for dev
# DATABASE_URL="postgresql://user:pass@localhost:5432/knowl"  # Postgres for prod

# Anthropic
ANTHROPIC_API_KEY="sk-ant-..."                  # Required for AI coach + scoring

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"      # Used for links
NODE_ENV="development"                          # development | production
```

## Local Dev Commands

```bash
# Initial setup
npm install
npx prisma db push          # Create/update DB schema
npx prisma db seed           # Load demo data
npm run dev                  # Start dev server on :3000

# Development
npx prisma studio            # Visual DB browser on :5555
npm run build                # Production build
npm run start                # Start production server

# Database
npx prisma migrate dev       # Create migration
npx prisma generate          # Regenerate client after schema change

# Deployment — Nice to Have (see oracle_deployment_runbook.md)
# bash scripts/deploy.sh     # Full deploy to Oracle VM (only if time permits)
```
