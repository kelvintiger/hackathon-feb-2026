# Knowl — Progress Tracker

## Current Date: 2026-02-19

---

## Today's Priorities (Critical First)

### Stage 0 — Foundations (TARGET: Complete by Hour 4)

| # | Task | Owner | Status |
|---|------|-------|--------|
| 0.1 | Scaffold Next.js project with TS, Tailwind, App Router | Ethan | [ ] Not started |
| 0.2 | Install and configure Prisma with SQLite | Ethan | [ ] Not started |
| 0.3 | Write Prisma schema (all models from data_model.md) | Ethan | [ ] Not started |
| 0.4 | Create seed script with demo data | Ethan | [ ] Not started |
| 0.5 | Install shadcn/ui + base components | Adam | [ ] Not started |
| 0.6 | Build app layout: sidebar, header, role switcher | Adam | [ ] Not started |
| 0.7 | Create route skeleton: all pages with placeholders | Adam | [ ] Not started |
| 0.8 | Create .env.example with all required vars | Ethan | [ ] Not started |

---

## Completed

_Move tasks here when done._

| # | Task | Owner | Completed |
|---|------|-------|-----------|
| — | Write PRD | Team | 2026-02-19 |
| — | Create planning docs (staged plan, data model, API contract, etc.) | PM | 2026-02-19 |

---

## In Progress

| # | Task | Owner | Notes |
|---|------|-------|-------|
| — | — | — | — |

---

## Blockers

| Blocker | Who's Blocked | Resolution | Status |
|---------|--------------|------------|--------|
| Anthropic API key | Ethan | Need API key for AI coach and scoring | Open |

---

## Next (After Stage 0)

### Stage 1 — MVP Demo (TARGET: Hours 4–16)

**Ethan (Backend):**
- [ ] POST /api/drafts — save draft endpoint
- [ ] POST /api/ai/coach — AI coach endpoint
- [ ] POST /api/sessions/:id/submit — submit endpoint
- [ ] POST /api/scoring/generate — scoring engine
- [ ] GET /api/tester/queue — review queue
- [ ] GET /api/tester/review/:sessionId — review data
- [ ] POST /api/scoring/human — save human scores
- [ ] GET /api/learner/dashboard — dashboard data
- [ ] GET /api/learner/percentiles — percentile computation

**Adam (Frontend):**
- [ ] Writing editor component
- [ ] AI coach chat panel with guided buttons
- [ ] Draft sidebar with checkpoint list
- [ ] Submit dialog with reflection
- [ ] Tester review queue page
- [ ] Split-view grader page
- [ ] Manual scoring panel
- [ ] Learner dashboard (radar chart, focus areas, drills)
- [ ] Percentile card and histogram

---

## Demo Readiness Checklist

| Item | Status | Notes |
|------|--------|-------|
| Tester can create assignment | :x: | Stage 1 |
| Learner can write + save drafts | :x: | Stage 1 |
| AI coach works | :x: | Stage 1 |
| Learner can submit | :x: | Stage 1 |
| Scoring engine generates scores | :x: | Stage 1 |
| Receipts display (rubric delta, prompt trace) | :x: | Stage 1 |
| Tester can review + override scores | :x: | Stage 1 |
| Learner dashboard loads | :x: | Stage 1 |
| Percentile card shows | :x: | Stage 1 |
| Coding workspace works | :x: | Stage 1 (should have) |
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
