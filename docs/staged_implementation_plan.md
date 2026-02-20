# Knowl — Staged Implementation Plan

## Scope Statement

Knowl is an AI-powered work IDE and evaluation layer that measures both output quality and learning effort. For this hackathon we will ship one coherent system demonstrating the complete core loop: a Tester creates an assignment, a Learner completes work in Knowl with draft checkpoints and an AI coach, Knowl generates suggested scores with transparent receipts, the Tester reviews and sets final scores with manual tools, and the Learner receives a dashboard with focus areas, drills, and private percentiles. We will demonstrate two workspace types (Writing and Coding). If time permits after the app is stable, we will deploy to Oracle Cloud Infrastructure, but Oracle hosting is strictly a Nice to Have — the demo can run from localhost. The product thesis — skill is process plus output, humans stay in control — must be obvious to judges within 60 seconds of the demo.

---

## Demo Definition of Done

- [ ] Tester can create an AP Writing assignment with rubric and weights
- [ ] Learner can open assignment, write in the editor, save draft checkpoints
- [ ] AI coach chat works (sends prompts to Claude, returns responses linked to current work)
- [ ] Learner can submit final work
- [ ] Scoring engine generates suggested output + effort scores with receipts
- [ ] Tester can view review queue, open a submission, see receipts
- [ ] Tester can adjust scores per dimension with rationale (manual override)
- [ ] Learner dashboard shows skill map, focus areas, and at least one drill link
- [ ] Percentile card shows learner position within cohort
- [ ] Coding workspace loads with a basic code editor and test runner
- [ ] Prompt trace shows timestamped AI interactions tagged to sections
- [ ] Seed data exists so the demo is pre-loaded and fast
- [ ] 7-minute demo can be performed end-to-end without errors
- [ ] (Nice to Have) App is live on Oracle Cloud at a public URL

---

## Tech Stack Decision

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 14 (App Router) + TypeScript | Full-stack in one repo, SSR, API routes, fast with AI assistants |
| Database | PostgreSQL (prod) / SQLite (dev) | Prisma makes switching trivial; Postgres on Oracle VM |
| ORM | Prisma | Type-safe, migrations, seeding |
| UI | Tailwind CSS + shadcn/ui | Fastest way to get polished components |
| AI | Anthropic Claude API (claude-sonnet-4-6) | Sponsor-friendly, fast, good at rubric evaluation |
| Code Editor | Monaco Editor (@monaco-editor/react) | VS Code quality in the browser |
| Writing Editor | Tiptap or textarea with markdown | Lightweight rich text |
| Hosting (Nice to Have) | Oracle Cloud Compute VM (Always Free ARM) | Simplest path if time permits — SSH, install Node, run app |
| Process Manager | PM2 | Keeps app alive (for Oracle deploy only) |
| Reverse Proxy | Caddy | Auto-HTTPS (for Oracle deploy only) |

---

## Stage 0 — Foundations (Hours 0–4)

### Goals
Get both devs unblocked with a running local app, shared data model, and seed data.

### Critical (must ship)
1. Next.js project scaffolded with TypeScript, Tailwind, shadcn/ui
2. Prisma schema defined and migrated (SQLite for local dev)
3. Seed script with demo data (1 tester, 3 learners, 2 assignments, sample sessions)
4. Basic layout: nav, role switcher (tester/learner), routing skeleton
5. Git repo structure with `.env.example` and README

### Should Have
6. Mock auth (role selector, no real login — saves hours)
7. shadcn/ui base components installed (Button, Card, Input, Tabs, Dialog, Table)

### Nice to Have
8. Real auth with NextAuth.js (email/password)

### Technical Tasks

| # | Task | Acceptance Criteria | Owner |
|---|------|---------------------|-------|
| 0.1 | `npx create-next-app@latest` with TS, Tailwind, App Router | App runs on localhost:3000 | Ethan |
| 0.2 | Install and configure Prisma with SQLite | `npx prisma db push` works | Ethan |
| 0.3 | Write Prisma schema (all models) | Schema matches `/docs/data_model.md` | Ethan |
| 0.4 | Seed script with demo data | `npx prisma db seed` populates sample data | Ethan |
| 0.5 | Install shadcn/ui + base components | Components render in a test page | Adam |
| 0.6 | App layout: sidebar nav, header, role switcher | Can toggle Tester/Learner view | Adam |
| 0.7 | Route skeleton: all pages exist with placeholder content | Every route from code structure doc loads | Adam |
| 0.8 | `.env.example` with all required vars documented | Copy and fill works | Ethan |

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Prisma schema wrong | Keep it minimal; only add fields the demo touches |
| shadcn install issues | Pin versions; Adam starts with raw Tailwind if needed |

---

## Stage 1 — MVP Demo (Hours 4–16)

### Goals
Build the complete core loop end-to-end. Every feature a judge will see in the demo must work by end of Stage 1.

### Critical (must ship)
1. Writing workspace: editor with draft save (explicit + autosave)
2. AI coach: chat panel that sends learner work + prompt to Claude, returns response
3. Activity capture: draft snapshots stored, AI interactions logged with timestamps
4. Submission flow: learner clicks Submit, enters reflection, session closes
5. Scoring engine: generates suggested output + effort scores from rubric + drafts + AI log
6. Receipts: rubric delta chart data, diff summary, prompt trace summary
7. Tester review queue: list submissions with suggested scores and flags
8. Split-view grader: artifact left, receipts center, scoring controls right
9. Manual scoring: tester adjusts per-dimension scores with rationale
10. Learner dashboard: skill map (radar chart), top 3 focus areas

### Should Have
12. Coding workspace with Monaco editor and basic test runner (run JS tests in API)
13. Percentile card: learner vs cohort (computed from seed data + current submission)
14. Prompt trace timeline: list of AI interactions with timestamps and section tags
15. Drill links: at least 3 static drill prompts based on focus areas
16. Cohort distribution histogram

### Nice to Have
17. Section-level history (per-section snapshots across drafts)
18. Triage sorting (sort review queue by confidence/discrepancy)
19. Second template demo (coding rubric)

### Technical Tasks

| # | Task | Acceptance Criteria | Owner |
|---|------|---------------------|-------|
| **Writing Workspace** | | | |
| 1.1 | Writing editor component (Tiptap or textarea) | Can type, see formatted text | Adam |
| 1.2 | Draft save: explicit "Save Checkpoint" button | Clicking save creates a Draft record via API | Adam + Ethan |
| 1.3 | Autosave: save every 60s if content changed | Drafts appear in version list | Adam + Ethan |
| 1.4 | Draft list sidebar: show checkpoint history | Can click a past draft to view (read-only) | Adam |
| 1.5 | POST /api/drafts endpoint | Saves draft to DB, returns draft object | Ethan |
| 1.6 | GET /api/sessions/:id/drafts endpoint | Returns ordered list of drafts | Ethan |
| **AI Coach** | | | |
| 1.7 | AI coach chat panel (right sidebar) | Can type a message, see response | Adam |
| 1.8 | Guided prompt buttons (critique, find gaps, improve structure) | Clicking button sends pre-filled prompt | Adam |
| 1.9 | POST /api/ai/coach endpoint | Sends work context + prompt to Claude, returns response, logs to DB | Ethan |
| 1.10 | AI interaction logging (AiInteraction model) | Each exchange saved with timestamp, prompt, response, section | Ethan |
| **Submission** | | | |
| 1.11 | Submit button + reflection modal | Learner types reflection, clicks submit | Adam |
| 1.12 | POST /api/sessions/:id/submit endpoint | Sets session to SUBMITTED, saves reflection | Ethan |
| **Scoring Engine** | | | |
| 1.13 | Scoring engine: output score generation | Claude evaluates final work against rubric, returns per-dimension scores + rationale | Ethan |
| 1.14 | Scoring engine: effort score generation | Compute rubric delta (Draft 0 vs Final), count meaningful revisions, classify AI usage | Ethan |
| 1.15 | POST /api/scoring/generate endpoint | Generates and stores SuggestedScore records | Ethan |
| 1.16 | Receipts generation: rubric deltas, diff summary, prompt trace | Stored as JSON on SuggestedScore | Ethan |
| **Tester Dashboard** | | | |
| 1.17 | Review queue page: table of submissions | Shows learner, assignment, suggested scores, status | Adam |
| 1.18 | GET /api/tester/queue endpoint | Returns submissions with scores and flags | Ethan |
| 1.19 | Split-view grader page | Three-pane layout: artifact, receipts, scoring | Adam |
| 1.20 | Receipts display: rubric delta chart, diff highlights, prompt trace | Visual receipts from scoring data | Adam |
| 1.21 | Manual scoring panel: per-dimension sliders + note fields | Tester can adjust each dimension | Adam |
| 1.22 | POST /api/scoring/human endpoint | Saves HumanScore with overrides and rationale | Ethan |
| 1.23 | Final score computation + confirm button | Weighted score displayed, tester confirms | Adam + Ethan |
| 1.24 | Feedback form: 2 strengths, 2 improvements, drill rec | Tester fills out, saved to DB | Adam + Ethan |
| **Learner Dashboard** | | | |
| 1.25 | Skill map radar chart (4-6 dimensions) | Renders with score data | Adam |
| 1.26 | Top 3 focus areas with action + excerpt | Computed from lowest-scoring dimensions | Adam + Ethan |
| 1.27 | GET /api/learner/dashboard endpoint | Returns skill map, focus areas, highlights | Ethan |
| 1.28 | Practice drill links | At least 3 drill prompts, clicking opens AI coach with drill | Adam |
| **Coding Workspace** | | | |
| 1.29 | Monaco editor component | Loads, syntax highlighting works | Adam |
| 1.30 | Basic test runner: POST /api/code/run | Runs learner code + test assertions, returns pass/fail | Ethan |
| 1.31 | Test results display | Shows pass/fail per test case | Adam |
| **Percentiles** | | | |
| 1.32 | Percentile computation logic | Per-cohort percentile rank from final scores | Ethan |
| 1.33 | Percentile card UI | Shows overall, output, effort percentiles | Adam |
| 1.34 | Cohort distribution histogram | Bar chart showing learner position | Adam |

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Claude API rate limits during demo | Cache scoring results; pre-generate for seed data |
| Scoring engine output is poor quality | Fine-tune prompts; use structured output; have fallback seed scores |
| Monaco editor bundle too large | Dynamic import with next/dynamic, loading skeleton |
| Too many features for 12 hours | Cut coding workspace (show seed data); cut percentiles to static mock |

---

## Stage 2 — Polish & Demo Prep (Hours 16–24)

### Goals
Harden the demo path, fix bugs, optimize performance, rehearse the pitch.

### Critical (must ship)
1. All demo-path bugs fixed
2. Seed data tuned for compelling demo story (show clear improvement Draft 0 → Final)
3. Loading states and error handling on demo-critical paths
4. Demo rehearsal: full 7-minute run-through at least twice

### Should Have
5. Prompt trace timeline page with section tags
6. UI polish: consistent spacing, colors, responsive layout
7. Highlight reel on learner dashboard (most improved dimension, best revision)
8. Coding workspace connected to scoring engine

### Nice to Have
9. Blame view (highlight text → see originating prompt/checkpoint)
10. Report export (PDF summary of scores and feedback)
11. Triage sorting in review queue
12. Animated transitions between demo steps
13. **Oracle Cloud deployment** — Provision OCI Compute VM, install Node + PostgreSQL + Caddy, deploy app, verify public URL. Only attempt after all Critical and Should Have items are complete and stable. See `oracle_deployment_runbook.md` for full steps.

### Technical Tasks

| # | Task | Acceptance Criteria | Owner |
|---|------|---------------------|-------|
| 2.1 | End-to-end demo walkthrough — identify bugs | Bug list created | Both |
| 2.2 | Fix all demo-path bugs | Demo runs clean | Both |
| 2.3 | Craft seed data: realistic AP Writing drafts showing improvement | Draft 0 is rough, Draft 1 is better, Final is strong | Ethan |
| 2.4 | Pre-generate scoring results for seed data | Scores and receipts load instantly in demo | Ethan |
| 2.5 | Loading skeletons on all pages | No blank flashes during demo | Adam |
| 2.6 | Error boundaries on critical routes | App doesn't crash if API fails | Adam |
| 2.7 | Prompt trace timeline UI | Shows timestamped prompts with section tags | Adam |
| 2.8 | UI consistency pass: fonts, colors, spacing | Looks polished and cohesive | Adam |
| 2.9 | Demo script rehearsal #1 | Complete run-through, note issues | Both |
| 2.10 | Demo script rehearsal #2 | Clean run, under 7 minutes | Both |
| 2.11 | Prepare backup: cached responses for slow API | Demo works even if Claude API is slow | Ethan |
| **Nice to Have — Oracle Deployment (only after everything above is done)** | | | |
| 2.12 | Provision Oracle VM (Always Free ARM A1) | SSH works, ports 80/443 open | Ethan |
| 2.13 | Install Node 20 + PostgreSQL 16 + Caddy on VM | `node -v` and `psql` work on VM | Ethan |
| 2.14 | Create deploy.sh script | Running script builds and starts app on VM | Ethan |
| 2.15 | Deploy app + seed production DB | Everything works at public URL | Ethan |
| 2.16 | Smoke test Oracle deployment | Demo runs end-to-end on Oracle URL | Both |

### Risks & Mitigations
| Risk | Mitigation |
|------|-----------|
| Demo runs over 7 minutes | Cut coding template to a quick flash; rehearse until tight |
| Claude API slow during demo | Pre-cache all AI responses for demo account; AI coach can work with cached responses |
| Oracle deploy attempted but VM fails | Don't attempt Oracle until localhost demo is rock-solid. Demo from localhost is the default plan. |

---

## Merge Plan

### Branch Strategy
```
main ──────────────────────────────── (always deployable)
  ├── ethan/stage-0-foundation
  ├── adam/stage-0-ui-skeleton
  ├── ethan/stage-1-backend
  ├── adam/stage-1-frontend
  ├── ethan/stage-1-scoring
  ├── adam/stage-1-dashboards
  └── ...
```

### Rules
1. **main is always deployable.** Never push broken code to main.
2. **Short-lived branches.** Each branch maps to 2-4 hours of work, max.
3. **PR into main.** No direct pushes. PRs can be self-merged after a quick sanity check (no formal review required — hackathon speed).
4. **Prefix branches** with `ethan/` or `adam/` to avoid collision.
5. **Rebase before merge** to keep history clean.

### Integration Checkpoints
| Checkpoint | When | What |
|-----------|------|------|
| IC-0 | End of Stage 0 (Hour 4) | Both merge foundations. App runs, DB has seed data, routes exist. |
| IC-1a | Mid Stage 1 (Hour 8) | Writing workspace + AI coach connected to backend APIs. |
| IC-1b | End of Stage 1 (Hour 16) | Full core loop works. Tester and learner flows connected. |
| IC-2 | End of Stage 2 (Hour 20) | Polish merged. Demo-ready build runs on localhost. Oracle deploy attempted if time. |

### Conflict Avoidance
- Ethan owns: `prisma/`, `src/app/api/`, `src/lib/`, `deploy.sh`, `.env.example`
- Adam owns: `src/app/(pages)/`, `src/components/`, `tailwind.config.ts`
- Shared (coordinate): `src/app/layout.tsx`, `src/types/`, `package.json`
