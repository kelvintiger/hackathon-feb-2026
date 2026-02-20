1. **Blind-First Review (Feature 1)**
- Goal: reduce reviewer bias by hiding identity during initial scoring.
- Changes:
  - Add `blindMode` state (default `true`) in `/Users/adamkuca/dev/projects/umich-ai-hackathon-2026/src/app/tester/review/[sessionId]/page.tsx`.
  - While `blindMode` is on:
    - Replace learner name with `Anonymous Learner`.
    - Hide reflection block (it can leak identity clues).
  - Add one button: `Reveal identity` (manual opt-in).
  - Add a small “Blind review active” badge/text.
- Why this is strong: very visible fairness control with low engineering cost.
- Effort: ~20–30 min.

2. **Second-Review Trigger (Feature 2)**
- Goal: add fairness QA for uncertain or disputed cases.
- Backend changes:
  - Update `/Users/adamkuca/dev/projects/umich-ai-hackathon-2026/src/app/api/tester/review/[sessionId]/complete/route.ts` to compute a simple trigger before setting status.
  - Trigger rule (keep simple):
    - `lowConfidence`: suggested output/effort confidence `< 0.65`
    - `highOverride`: human vs suggested delta `>= 20%` of max score (output or effort)
  - Status behavior:
    - From `SUBMITTED` + trigger => set `IN_REVIEW` (needs 2nd review)
    - From `IN_REVIEW` => set `REVIEWED` (2nd reviewer closes it)
  - Return `{ status, lowConfidence, highOverride }`.
- Frontend changes:
  - In `/Users/adamkuca/dev/projects/umich-ai-hackathon-2026/src/app/tester/review/[sessionId]/page.tsx`, handle response:
    - If `IN_REVIEW`, show short confirmation message “Flagged for second review.”
  - In `/Users/adamkuca/dev/projects/umich-ai-hackathon-2026/src/app/tester/review/page.tsx`, relabel `IN_REVIEW` badge to `Needs 2nd Review`.
  - Optionally expose `needsSecondReview` in `/Users/adamkuca/dev/projects/umich-ai-hackathon-2026/src/app/api/tester/queue/route.ts` (not required if status label is enough).
- Why this is strong: gives you an auditable fairness process for schools/employers.
- Effort: ~45–60 min.

3. **Learner Transparency Card (Feature 4)**
- Goal: explicitly show “what we track / what we don’t,” which boosts trust and adoption.
- Changes:
  - Add a compact collapsible card in `/Users/adamkuca/dev/projects/umich-ai-hackathon-2026/src/app/learner/workspace/[sessionId]/page.tsx` (top area, always visible).
  - Content (static text):
    - `We track`: drafts, AI prompts/responses in this workspace, submission/reflection.
    - `We do not track`: webcam/mic, background apps, outside-IDE keystrokes, AI-detector claims.
    - One line tying to business value: “This creates an auditable grading record for fairer decisions.”
- Why this is strong: instantly addresses ethics/privacy concerns judges will ask.
- Effort: ~20 min.

4. **Demo Narrative Update (to reinforce business value)**
- Add 3 one-liners in your script:
  - “Review starts blind to reduce evaluator bias.”
  - “Low-confidence or high-disagreement cases are auto-escalated to second review.”
  - “Students can see exactly what data is and isn’t collected.”
- Business framing:
  - “This reduces disputes, improves trust, and gives institutions a defensible audit trail.”
- Effort: ~10 min.
