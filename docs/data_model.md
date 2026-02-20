# Knowl — Data Model

## Overview

All models use Prisma ORM. Development uses SQLite; production on Oracle uses PostgreSQL. The schema is designed for the hackathon demo — minimal fields, no premature optimization.

## Entity Relationship Diagram (text)

```
User 1──* Assignment (as tester)
User 1──* Session (as learner)
Assignment 1──* Session
Session 1──* Draft
Session 1──* AiInteraction
Session 1──* SuggestedScore
Session 1──* HumanScore
Session 1──1 Feedback
```

## Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"       // Switch to "postgresql" for Oracle prod
  url      = env("DATABASE_URL")
}

model User {
  id          String   @id @default(cuid())
  name        String
  email       String   @unique
  role        Role
  createdAt   DateTime @default(now())

  // Relations
  assignments  Assignment[]   // Assignments created (tester)
  sessions     Session[]      // Sessions started (learner)
  humanScores  HumanScore[]   // Scores given (tester)
  feedbacks    Feedback[]     // Feedback given (tester)
}

enum Role {
  TESTER
  LEARNER
}

model Assignment {
  id              String         @id @default(cuid())
  title           String
  description     String
  type            AssignmentType
  rubric          String         // JSON: array of { dimension, description, maxPoints }
  constraints     String?        // Free text constraints
  aiMode          AiMode         @default(COACH)
  outputWeight    Int            @default(60)  // percentage
  effortWeight    Int            @default(40)  // percentage
  testerId        String
  createdAt       DateTime       @default(now())

  // Relations
  tester    User      @relation(fields: [testerId], references: [id])
  sessions  Session[]
}

enum AssignmentType {
  WRITING
  CODING
  DOC
}

enum AiMode {
  COACH    // AI gives guidance, not direct answers
  ASSIST   // AI can help more directly
  OPEN     // No restrictions on AI use
}

model Session {
  id            String        @id @default(cuid())
  assignmentId  String
  learnerId     String
  status        SessionStatus @default(ACTIVE)
  reflection    String?       // Learner's reflection on submission
  startedAt     DateTime      @default(now())
  submittedAt   DateTime?

  // Relations
  assignment      Assignment       @relation(fields: [assignmentId], references: [id])
  learner         User             @relation(fields: [learnerId], references: [id])
  drafts          Draft[]
  aiInteractions  AiInteraction[]
  suggestedScores SuggestedScore[]
  humanScores     HumanScore[]
  feedback        Feedback?
}

enum SessionStatus {
  ACTIVE
  SUBMITTED
  IN_REVIEW
  REVIEWED
}

model Draft {
  id         String   @id @default(cuid())
  sessionId  String
  version    Int      // 0 = first draft, increments
  content    String   // Full content at this checkpoint
  sections   String?  // JSON: array of { id, title, content } for section tracking
  isAutoSave Boolean  @default(false)
  createdAt  DateTime @default(now())

  // Relations
  session Session @relation(fields: [sessionId], references: [id])

  @@index([sessionId, version])
}

model AiInteraction {
  id            String   @id @default(cuid())
  sessionId     String
  prompt        String
  response      String
  promptType    String?  // "critique", "find_gaps", "improve_structure", "custom", etc.
  activeSection String?  // Which section the learner was in when prompting
  model         String   @default("claude-sonnet-4-6")
  createdAt     DateTime @default(now())

  // Relations
  session Session @relation(fields: [sessionId], references: [id])

  @@index([sessionId, createdAt])
}

model SuggestedScore {
  id         String    @id @default(cuid())
  sessionId  String
  type       ScoreType
  dimensions String    // JSON: array of { dimension, score, maxScore, rationale, excerpts }
  totalScore Float
  receipts   String    // JSON: { rubricDeltas, diffSummary, promptTraceSummary, reflectionExcerpt }
  confidence Float?    // 0-1, how confident the model is
  createdAt  DateTime  @default(now())

  // Relations
  session Session @relation(fields: [sessionId], references: [id])

  @@index([sessionId])
}

enum ScoreType {
  OUTPUT
  EFFORT
}

model HumanScore {
  id             String    @id @default(cuid())
  sessionId      String
  reviewerId     String
  type           ScoreType
  dimensions     String    // JSON: array of { dimension, suggestedScore, finalScore, reason }
  totalScore     Float
  overrideReason String?   // If total differs from suggested
  createdAt      DateTime  @default(now())

  // Relations
  session  Session @relation(fields: [sessionId], references: [id])
  reviewer User    @relation(fields: [reviewerId], references: [id])

  @@index([sessionId])
}

model Feedback {
  id                  String   @id @default(cuid())
  sessionId           String   @unique
  reviewerId          String
  strengths           String   // JSON: array of strings
  improvements        String   // JSON: array of strings
  drillRecommendation String?
  createdAt           DateTime @default(now())

  // Relations
  session  Session @relation(fields: [sessionId], references: [id])
  reviewer User    @relation(fields: [reviewerId], references: [id])
}
```

## JSON Field Formats

### Assignment.rubric
```json
[
  { "dimension": "Thesis & Argument", "description": "Clear, debatable thesis with logical argument", "maxPoints": 5 },
  { "dimension": "Evidence & Support", "description": "Relevant evidence, properly cited", "maxPoints": 5 },
  { "dimension": "Organization", "description": "Logical flow, transitions, paragraph structure", "maxPoints": 5 },
  { "dimension": "Style & Voice", "description": "Appropriate tone, varied sentence structure", "maxPoints": 5 }
]
```

### SuggestedScore.dimensions (output)
```json
[
  { "dimension": "Thesis & Argument", "score": 4, "maxScore": 5, "rationale": "Strong thesis but counterargument could be stronger", "excerpts": ["The fundamental challenge of..."] },
  { "dimension": "Evidence & Support", "score": 3, "maxScore": 5, "rationale": "Two sources cited, but one is weak", "excerpts": ["According to Smith (2024)..."] }
]
```

### SuggestedScore.dimensions (effort)
```json
[
  { "dimension": "Rubric Improvement", "score": 8, "maxScore": 10, "rationale": "Significant improvement from Draft 0 to Final across all rubric dimensions" },
  { "dimension": "Meaningful Revisions", "score": 6, "maxScore": 10, "rationale": "4 substantive revisions, 2 minor edits" },
  { "dimension": "AI Usage Quality", "score": 7, "maxScore": 10, "rationale": "Used AI for critique and structure, not copy-paste" },
  { "dimension": "Reflection Quality", "score": 5, "maxScore": 10, "rationale": "Brief but shows awareness of improvements made" }
]
```

### SuggestedScore.receipts
```json
{
  "rubricDeltas": [
    { "dimension": "Thesis & Argument", "draft0Score": 2, "finalScore": 4, "delta": 2 }
  ],
  "diffSummary": {
    "totalCheckpoints": 5,
    "meaningfulRevisions": 3,
    "linesAdded": 45,
    "linesRemoved": 12
  },
  "promptTraceSummary": {
    "totalPrompts": 8,
    "promptTypes": { "critique": 3, "improve_structure": 2, "find_gaps": 1, "custom": 2 },
    "learningOriented": 6,
    "directAnswer": 2
  },
  "reflectionExcerpt": "I learned that my thesis needed to be more specific..."
}
```

## Seed Data Spec

The seed script (`prisma/seed.ts`) creates:

| Entity | Count | Details |
|--------|-------|---------|
| Users | 4 | 1 tester (Prof. Martinez), 3 learners (Alice, Bob, Carol) |
| Assignments | 2 | 1 AP Writing, 1 Coding |
| Sessions | 4 | Alice + Bob on Writing, Alice + Carol on Coding |
| Drafts | ~12 | 3 drafts per session (Draft 0, Draft 1, Final) |
| AiInteractions | ~16 | 4 per session (critique, improve, gaps, custom) |
| SuggestedScores | 4 | 1 output + 1 effort per submitted session |
| HumanScores | 2 | Tester has reviewed Alice's writing submission |
| Feedback | 1 | For Alice's reviewed submission |

Seed data must tell a compelling story:
- Alice's Draft 0 is rough (score ~2/5), Final is strong (score ~4/5) — shows clear improvement
- Bob's drafts show less improvement — creates contrast for percentile comparison
- Pre-generated scores make the demo instant (no waiting for Claude API)
