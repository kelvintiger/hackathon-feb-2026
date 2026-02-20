# Knowl — API Contractss

## Base URL
- Local: `http://localhost:3000/api`
- Production: `https://<oracle-vm-ip>/api`

## Conventions
- All endpoints return JSON
- Dates are ISO 8601 strings
- Errors return `{ error: string, details?: string }`
- No auth header required (mock auth via role switcher in UI — hackathon simplification)
- Current user is passed via `x-user-id` header (set by the role switcher component)

---

## Assignments

### POST /api/assignments
Create a new assignment (tester only).

**Request:**
```json
{
  "title": "AP Writing: Argumentative Essay",
  "description": "Write a 500-word argumentative essay on whether AI should be used in classrooms.",
  "type": "WRITING",
  "rubric": [
    { "dimension": "Thesis & Argument", "description": "Clear, debatable thesis", "maxPoints": 5 },
    { "dimension": "Evidence & Support", "description": "Relevant, cited evidence", "maxPoints": 5 },
    { "dimension": "Organization", "description": "Logical flow and transitions", "maxPoints": 5 },
    { "dimension": "Style & Voice", "description": "Appropriate tone, sentence variety", "maxPoints": 5 }
  ],
  "constraints": "500 words minimum. At least 2 sources.",
  "aiMode": "COACH",
  "outputWeight": 60,
  "effortWeight": 40
}
```

**Response: 201**
```json
{
  "id": "clx...",
  "title": "AP Writing: Argumentative Essay",
  "type": "WRITING",
  "createdAt": "2026-02-19T..."
}
```

### GET /api/assignments
List all assignments.

**Query params:** `?type=WRITING` (optional filter)

**Response: 200**
```json
[
  {
    "id": "clx...",
    "title": "AP Writing: Argumentative Essay",
    "type": "WRITING",
    "tester": { "id": "...", "name": "Prof. Martinez" },
    "sessionCount": 3,
    "createdAt": "2026-02-19T..."
  }
]
```

### GET /api/assignments/:id
Get assignment details including rubric.

---

## Sessions

### POST /api/sessions
Start a new session (learner opens an assignment).

**Request:**
```json
{
  "assignmentId": "clx..."
}
```

**Response: 201**
```json
{
  "id": "clx...",
  "assignmentId": "clx...",
  "status": "ACTIVE",
  "startedAt": "2026-02-19T..."
}
```

### GET /api/sessions/:id
Get session details with related data.

**Response: 200**
```json
{
  "id": "clx...",
  "assignment": { "id": "...", "title": "...", "rubric": [...], "aiMode": "COACH" },
  "learner": { "id": "...", "name": "Alice" },
  "status": "ACTIVE",
  "drafts": [...],
  "aiInteractions": [...],
  "startedAt": "...",
  "submittedAt": null
}
```

### POST /api/sessions/:id/submit
Submit final work.

**Request:**
```json
{
  "reflection": "I learned that my thesis needed to be more specific and that counterarguments strengthen my position."
}
```

**Response: 200**
```json
{
  "id": "clx...",
  "status": "SUBMITTED",
  "submittedAt": "2026-02-19T..."
}
```

---

## Drafts

### POST /api/drafts
Save a draft checkpoint.

**Request:**
```json
{
  "sessionId": "clx...",
  "content": "# My Essay\n\nArtificial intelligence is transforming...",
  "sections": [
    { "id": "intro", "title": "Introduction", "content": "Artificial intelligence is transforming..." },
    { "id": "body1", "title": "Argument 1", "content": "First, AI can personalize..." }
  ],
  "isAutoSave": false
}
```

**Response: 201**
```json
{
  "id": "clx...",
  "version": 2,
  "isAutoSave": false,
  "createdAt": "2026-02-19T..."
}
```

### GET /api/sessions/:id/drafts
Get all drafts for a session, ordered by version.

**Response: 200**
```json
[
  { "id": "...", "version": 0, "content": "...", "isAutoSave": false, "createdAt": "..." },
  { "id": "...", "version": 1, "content": "...", "isAutoSave": true, "createdAt": "..." },
  { "id": "...", "version": 2, "content": "...", "isAutoSave": false, "createdAt": "..." }
]
```

---

## AI Coach

### POST /api/ai/coach
Send a message to the AI agent.

`intent` controls behavior:
- `ask`: normal coaching/help response
- `edit`: request an edit proposal for selected text or full draft

**Request:**
```json
{
  "sessionId": "clx...",
  "prompt": "Can you critique my thesis statement?",
  "intent": "ask",
  "promptType": "critique",
  "activeSection": "intro",
  "currentContent": "# My Essay\n\nAI is good for education...",
  "selection": "AI is good for education...",
  "language": "markdown"
}
```

**Response: 200**
```json
{
  "id": "clx...",
  "response": "Your thesis \"AI is good for education\" is too vague. A stronger thesis would take a specific, debatable position...",
  "assistantMessage": "Your thesis is currently broad. I can propose a tighter version if you want.",
  "intent": "ask",
  "model": "claude-sonnet-4-6",
  "createdAt": "2026-02-19T...",
  "proposal": null
}
```

**Response example (edit intent):**
```json
{
  "id": "clx...",
  "response": "I drafted an edit proposal below.",
  "assistantMessage": "I tightened your thesis and made it debatable.",
  "intent": "edit",
  "model": "claude-sonnet-4-6",
  "createdAt": "2026-02-19T...",
  "proposal": {
    "proposalId": "prop_123",
    "summary": "Narrow thesis and add explicit condition",
    "proposedContent": "AI-powered tutoring should be used in classrooms when teachers require source-backed reasoning and reflection.",
    "diffStats": { "charsAdded": 38, "charsRemoved": 21 },
    "learningNudge": "What counterargument could challenge this thesis?"
  }
}
```

### POST /api/ai/coach/apply
Apply an edit proposal and create an AI-linked draft checkpoint.

**Request:**
```json
{
  "sessionId": "clx...",
  "interactionId": "clx...",
  "proposalId": "prop_123"
}
```

**Response: 200**
```json
{
  "status": "APPLIED",
  "draft": {
    "id": "clx...",
    "version": 4,
    "source": "AI_APPLY",
    "createdAt": "2026-02-19T..."
  }
}
```

### POST /api/ai/coach/reject
Reject an edit proposal without modifying draft content.

**Request:**
```json
{
  "sessionId": "clx...",
  "interactionId": "clx...",
  "proposalId": "prop_123",
  "reason": "I prefer my own phrasing."
}
```

**Response: 200**
```json
{
  "status": "REJECTED"
}
```

---

## Scoring

### POST /api/scoring/generate
Generate suggested scores for a submitted session. Called after submission.

**Request:**
```json
{
  "sessionId": "clx..."
}
```

**Response: 200**
```json
{
  "output": {
    "id": "clx...",
    "type": "OUTPUT",
    "dimensions": [
      { "dimension": "Thesis & Argument", "score": 4, "maxScore": 5, "rationale": "...", "excerpts": ["..."] }
    ],
    "totalScore": 15.5,
    "confidence": 0.82
  },
  "effort": {
    "id": "clx...",
    "type": "EFFORT",
    "dimensions": [
      { "dimension": "Rubric Improvement", "score": 8, "maxScore": 10, "rationale": "..." }
    ],
    "totalScore": 26,
    "confidence": 0.75
  },
  "receipts": {
    "rubricDeltas": [...],
    "diffSummary": { "totalCheckpoints": 5, "meaningfulRevisions": 3 },
    "promptTraceSummary": { "totalPrompts": 8, "learningOriented": 6 },
    "reflectionExcerpt": "I learned that..."
  }
}
```

### POST /api/scoring/human
Save tester's manual scores.

**Request:**
```json
{
  "sessionId": "clx...",
  "type": "OUTPUT",
  "dimensions": [
    { "dimension": "Thesis & Argument", "suggestedScore": 4, "finalScore": 3, "reason": "Thesis is clear but not debatable enough" }
  ],
  "totalScore": 14.0,
  "overrideReason": "Adjusted thesis dimension down based on rubric calibration"
}
```

**Response: 201**
```json
{
  "id": "clx...",
  "type": "OUTPUT",
  "totalScore": 14.0,
  "createdAt": "2026-02-19T..."
}
```

---

## Tester Dashboard

### GET /api/tester/queue
Get review queue.

**Query params:** `?assignmentId=clx...` (optional filter)

**Response: 200**
```json
[
  {
    "sessionId": "clx...",
    "learner": { "id": "...", "name": "Alice" },
    "assignment": { "id": "...", "title": "AP Writing..." },
    "status": "SUBMITTED",
    "suggestedOutputScore": 15.5,
    "suggestedEffortScore": 26,
    "confidence": 0.82,
    "flags": ["high_discrepancy"],
    "submittedAt": "2026-02-19T..."
  }
]
```

### GET /api/tester/review/:sessionId
Get full review data for a session.

**Response: 200**
```json
{
  "session": { ... },
  "finalDraft": { "content": "...", "sections": [...] },
  "allDrafts": [...],
  "aiInteractions": [...],
  "suggestedScores": { "output": {...}, "effort": {...} },
  "humanScores": { "output": null, "effort": null },
  "receipts": { ... }
}
```

---

## Feedback

### POST /api/feedback
Save tester feedback for a session.

**Request:**
```json
{
  "sessionId": "clx...",
  "strengths": ["Strong use of evidence in paragraphs 2-3", "Clear improvement in thesis from Draft 0"],
  "improvements": ["Counterargument section needs more depth", "Citation format inconsistent"],
  "drillRecommendation": "counterargument"
}
```

### POST /api/tester/review/:sessionId/complete
Mark review as complete.

**Response: 200**
```json
{ "status": "REVIEWED" }
```

---

## Learner Dashboard

### GET /api/learner/dashboard
Get learner's dashboard data.

**Response: 200**
```json
{
  "skillMap": [
    { "dimension": "Thesis & Argument", "score": 3.5, "maxScore": 5, "trend": "up" },
    { "dimension": "Evidence & Support", "score": 4.0, "maxScore": 5, "trend": "stable" }
  ],
  "focusAreas": [
    {
      "dimension": "Organization",
      "score": 2.5,
      "action": "Practice outlining before writing. Focus on transition sentences.",
      "excerpt": "Your paragraph 3 jumps from education costs to AI ethics without a transition."
    }
  ],
  "drills": [
    { "id": "thesis", "title": "Thesis Strengthening", "prompt": "Rewrite this weak thesis to be more specific and debatable..." },
    { "id": "counterargument", "title": "Counterargument Practice", "prompt": "Given this position, write a strong counterargument..." }
  ],
  "highlightReel": {
    "mostImproved": { "dimension": "Thesis & Argument", "delta": 2.0 },
    "bestRevision": { "fromDraft": 0, "toDraft": 2, "excerpt": "Changed from 'AI is good' to 'AI-assisted learning improves...'" },
    "mostHelpfulPromptType": "critique"
  }
}
```

### GET /api/learner/percentiles/:assignmentId
Get percentile data for a specific assignment type.

**Response: 200**
```json
{
  "overall": { "percentile": 72, "totalLearners": 25 },
  "output": { "percentile": 65, "totalLearners": 25 },
  "effort": { "percentile": 85, "totalLearners": 25 },
  "distribution": {
    "bins": [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    "counts": [1, 0, 2, 3, 4, 5, 4, 3, 2, 1],
    "learnerBin": 70
  }
}
```

---

## Code Runner (Coding Workspace)

### POST /api/code/run
Run learner code against test cases.

**Request:**
```json
{
  "code": "function add(a, b) { return a + b; }",
  "testCode": "console.assert(add(1,2) === 3); console.assert(add(-1,1) === 0);",
  "language": "javascript"
}
```

**Response: 200**
```json
{
  "success": true,
  "results": [
    { "test": "add(1,2) === 3", "passed": true },
    { "test": "add(-1,1) === 0", "passed": true }
  ],
  "output": "",
  "error": null
}
```
