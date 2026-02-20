# Knowl — Progress Tracker

## Current Date: 2026-02-19

---

## Today's Priorities (Critical First)

### Stage 0 — Foundations (COMPLETE)

| # | Task | Owner | Status |
|---|------|-------|--------|
| 0.1 | Scaffold Next.js project with TS, Tailwind, App Router | Ethan | [x] Done |
| 0.2 | Install and configure Prisma with SQLite | Ethan | [x] Done |
| 0.3 | Write Prisma schema (all models from data_model.md) | Ethan | [x] Done |
| 0.4 | Create seed script with demo data | Ethan | [x] Done |
| 0.5 | Install shadcn/ui + base components | Adam | [x] Done |
| 0.6 | Build app layout: sidebar, header, role switcher | Adam | [x] Done |
| 0.7 | Create route skeleton: all pages with placeholders | Adam | [x] Done |
| 0.8 | Create .env.example with all required vars | Ethan | [x] Done |

---

## Stage 1 — MVP Demo (COMPLETE)

**Ethan (Backend):**
- [x] POST /api/drafts — save draft endpoint
- [x] POST /api/ai/coach — AI coach endpoint
- [x] POST /api/sessions/:id/submit — submit endpoint
- [x] POST /api/scoring/generate — scoring engine
- [x] GET /api/tester/queue — review queue
- [x] GET /api/tester/review/:sessionId — review data
- [x] POST /api/scoring/human — save human scores
- [x] GET /api/learner/dashboard — dashboard data
- [x] GET /api/learner/percentiles — percentile computation
- [x] GET /api/learner/submissions — submissions with scores & feedback
- [x] AI provider abstraction (Anthropic, OpenAI, Gemini) with canned fallback
- [x] Monaco editor for CODING assignments in workspace

**Adam (Frontend):**
- [x] Writing editor component
- [x] AI coach chat panel with guided buttons
- [x] Draft sidebar with checkpoint list
- [x] Submit dialog with reflection
- [x] Tester review queue page
- [x] Split-view grader page
- [x] Manual scoring panel
- [x] Learner dashboard (radar chart, focus areas, drills)
- [x] Percentile card and histogram
- [x] Learner submissions page with scores & feedback

---

## Completed

| # | Task | Owner | Completed |
|---|------|-------|-----------|
| — | Write PRD | Team | 2026-02-19 |
| — | Create planning docs (staged plan, data model, API contract, etc.) | PM | 2026-02-19 |
| 0.1–0.8 | All Stage 0 tasks | Ethan/Adam | 2026-02-19 |
| 1.x | All Stage 1 backend + frontend tasks | Ethan/Adam | 2026-02-19 |

---

## In Progress

| # | Task | Owner | Notes |
|---|------|-------|-------|
| — | — | — | — |

---

## Blockers

| Blocker | Who's Blocked | Resolution | Status |
|---------|--------------|------------|--------|
| Anthropic API key | Ethan | Using canned fallback provider | Resolved |

---

## Demo Readiness Checklist

| Item | Status | Notes |
|------|--------|-------|
| Tester can create assignment | :white_check_mark: | Done |
| Learner can write + save drafts | :white_check_mark: | Done |
| AI coach works | :white_check_mark: | Done (with canned fallback) |
| Learner can submit | :white_check_mark: | Done |
| Scoring engine generates scores | :white_check_mark: | Done |
| Receipts display (rubric delta, prompt trace) | :white_check_mark: | Done |
| Tester can review + override scores | :white_check_mark: | Done |
| Learner dashboard loads | :white_check_mark: | Done |
| Percentile card shows | :white_check_mark: | Done |
| Coding workspace works | :white_check_mark: | Done (Monaco editor) |
| Learner sees reviewed submissions | :white_check_mark: | Done |
| Seed data tells compelling story | :x: | Stage 2 |
| Loading states on all pages | :x: | Stage 2 |
| Demo rehearsed 2+ times | :x: | Stage 2 |
| Backup plan tested | :x: | Stage 2 |
| App live on Oracle (Nice to Have) | :x: | End of Stage 2, only if everything else is stable |

---

## Daily Standup Template

Copy this each day:

```markdown
## Date: YYYY-MM-DD

### Ethan
- Yesterday:
- Today:
- Blockers:

### Adam
- Yesterday:
- Today:
- Blockers:

### Integration Status
- Last merged to main:
- Next integration checkpoint:
- Demo readiness: X/14
```
