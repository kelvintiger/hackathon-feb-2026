# Knowl — Work Split & Workflow

## Team

| Name | Role | Focus | Vibe Coder |
|------|------|-------|------------|
| Ethan | Backend & Infra | API routes, DB, scoring engine, AI integration | AI assistant for backend code |
| Adam | Frontend & UX | Pages, components, editors, dashboards, charts | AI assistant for React/UI code |

---

## What Each Person Owns

### Ethan — Backend & Infrastructure

**Files:**
- `prisma/` — schema, migrations, seed script
- `src/app/api/` — all API route handlers
- `src/lib/` — database client, Claude wrapper, scoring logic, utilities
- `scripts/` — deploy script, any build scripts
- `.env.example` — environment variable documentation
- `next.config.ts` — server-side config

**Responsibilities:**
1. Design and implement the Prisma schema
2. Build all API endpoints per `api_contract.md`
3. Integrate Anthropic Claude API for AI coach and scoring engine
4. Write the scoring engine (output scorer, effort scorer, receipts generator)
5. Create seed data that tells a compelling demo story
6. Implement the code runner endpoint (sandboxed JS execution)
7. (Nice to Have, end of Stage 2) Provision Oracle VM and deploy — only after all core features are stable

### Adam — Frontend & User Experience

**Files:**
- `src/app/tester/` — all tester pages
- `src/app/learner/` — all learner pages
- `src/app/layout.tsx` — root layout
- `src/app/page.tsx` — landing page
- `src/components/` — all UI components
- `tailwind.config.ts` — theme and styling
- `public/` — static assets

**Responsibilities:**
1. Set up Tailwind + shadcn/ui + base theme
2. Build the app shell (sidebar, header, role switcher)
3. Implement writing editor with draft save UI
4. Implement AI coach chat panel with guided buttons
5. Build the tester review queue and split-view grader
6. Build the learner dashboard (skill map radar, focus areas, drills)
7. Build percentile card and cohort histogram
8. Implement loading states and error boundaries
9. Make the demo flow visually polished

---

## How to Avoid Merge Conflicts

### Principle: Own your directories, coordinate on shared files.

1. **Never edit files in the other person's directory** without asking.
2. **Shared files** that both may need to touch:
   - `src/types/index.ts` — Coordinate on Slack/Discord. Ethan defines API response types, Adam defines UI prop types.
   - `package.json` — Only Ethan adds backend deps, only Adam adds frontend deps. If both need to add deps, one person does it.
   - `src/app/layout.tsx` — Adam owns this. Ethan requests changes via message.
3. **Always pull before starting work:**
   ```bash
   git pull origin main
   ```
4. **Push frequently** — small, working increments. Don't let a branch live for more than 2-4 hours.
5. **Integration checkpoints** are mandatory pauses where both merge to main and verify everything works together.

---

## How to Use Vibe Coders Effectively

### Task Boundaries

Give your AI assistant well-scoped tasks. Good examples:

**Ethan's vibe coder tasks:**
- "Implement POST /api/drafts route handler. Input: sessionId, content, sections, isAutoSave. Save to Prisma Draft model. Return the created draft with version number. Here's the schema: [paste relevant model]"
- "Write the effort scoring function. It takes: array of drafts, array of AI interactions, and assignment rubric. It should compute rubric improvement (Draft 0 vs Final), count meaningful revisions, and classify AI usage. Return SuggestedScore format per data_model.md."
- "Create the seed.ts file with demo data per the spec in data_model.md."

**Adam's vibe coder tasks:**
- "Build a ReviewQueue component. It's a table showing submissions with columns: Learner, Assignment, Output Score, Effort Score, Confidence, Status. Use shadcn/ui Table. Data comes from GET /api/tester/queue. Here's the response shape: [paste from api_contract.md]"
- "Create AiCoachPanel component. Right sidebar with a chat interface. Has 4 guided buttons at top: Critique, Find Gaps, Improve Structure, Explain. User can also type custom messages. Messages are sent to POST /api/ai/coach. Show responses in chat bubbles."
- "Build a radar chart component using recharts for the skill map. Takes array of { dimension, score, maxScore }. Show a clean radar with labels."

### Prompt Templates

**For new component:**
```
Build a React component called [Name].
- Props: [list props with types]
- It should: [describe behavior]
- Use shadcn/ui components: [list which ones]
- Data comes from: [API endpoint or props]
- API response shape: [paste from api_contract.md]
- Style with Tailwind. Keep it clean and minimal.
```

**For new API route:**
```
Implement a Next.js App Router API route at [path].
- Method: [GET/POST]
- Input: [request body or query params]
- Logic: [describe what it does]
- Uses Prisma models: [list models]
- Returns: [response shape from api_contract.md]
- Import db from "@/lib/db"
```

**For debugging:**
```
This code has a bug. [Describe symptom].
Here's the code: [paste code]
Here's the error: [paste error]
The expected behavior is: [describe]
```

### Review Checklist — Before Merging AI-Generated Code

- [ ] Does it actually work? Run it locally.
- [ ] Does it match the API contract?
- [ ] Does it handle errors (try/catch on API calls, error states in UI)?
- [ ] Are there any hardcoded values that should be env vars?
- [ ] Is it importing from the right paths?
- [ ] Does it use the shared types from `src/types/index.ts`?
- [ ] No console.log left in (except intentional debug logging)?
- [ ] No unused imports?
- [ ] Does the UI look reasonable on a laptop screen? (Demo will be on a projector)

---

## Definition of Done for PRs

A PR is ready to merge when:

1. **It works locally** — the feature/fix is testable
2. **It doesn't break other things** — `npm run build` succeeds
3. **It matches the contract** — API routes match `api_contract.md`, UI calls the right endpoints
4. **It's scoped** — one feature per PR, not a kitchen sink
5. **The other person can pull main and everything still works**

### PR Merge Process (Hackathon Speed)
1. Create PR with a one-line description
2. Self-merge immediately (no formal review — we're in a hackathon)
3. If you touch a shared file, ping the other person on Slack before merging
4. After merge, the other person pulls immediately

---

## Integration Schedule

| Checkpoint | Time | Agenda | Duration |
|-----------|------|--------|----------|
| **IC-0: Foundations** | Hour 4 | Both merge to main. Verify: app runs, DB has seed data, all routes load placeholder pages. | 15 min |
| **IC-1a: First Connect** | Hour 8 | Writing workspace calls real API. AI coach works end-to-end. Quick smoke test together. | 15 min |
| **IC-1b: Core Loop** | Hour 16 | Full demo path works: create assignment → write → submit → score → review → dashboard. Fix any integration bugs. | 30 min |
| **IC-2: Demo Ready** | Hour 20 | All features merged and polished. Run full demo script together. Fix final bugs. | 30 min |
| **IC-3: Final** | Hour 23 | Final rehearsal. Attempt Oracle deploy if time permits. Prepare backup plan. | 30 min |

### Between Checkpoints
- Work independently on your branches
- Push to your branch frequently
- Merge to main when your feature is complete and working
- Pull main before starting new work

---

## Communication Protocol

1. **Start of session:** Quick sync — "I'm working on X, you working on Y?"
2. **When blocked:** Ask immediately. Don't waste 30+ minutes stuck.
3. **When merging to main:** Ping the other person: "Merged [feature], pull when ready"
4. **When changing shared types:** Agree on shape before implementing
5. **When something breaks:** Stop, fix together, then continue
