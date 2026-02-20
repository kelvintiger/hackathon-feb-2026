import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ---- Users ----
  const tester = await prisma.user.upsert({
    where: { email: "martinez@demo.knowl.dev" },
    update: {},
    create: {
      id: "tester-1",
      name: "Prof. Martinez",
      email: "martinez@demo.knowl.dev",
      role: "TESTER",
    },
  });

  const alice = await prisma.user.upsert({
    where: { email: "alice@demo.knowl.dev" },
    update: {},
    create: {
      id: "learner-1",
      name: "Alice Chen",
      email: "alice@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@demo.knowl.dev" },
    update: {},
    create: {
      id: "learner-2",
      name: "Bob Kim",
      email: "bob@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: "carol@demo.knowl.dev" },
    update: {},
    create: {
      id: "learner-3",
      name: "Carol Davis",
      email: "carol@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  // ---- Assignments ----
  const writingRubric = JSON.stringify([
    { dimension: "Thesis & Argument", description: "Clear, debatable thesis with logical argument structure", maxPoints: 5 },
    { dimension: "Evidence & Support", description: "Relevant evidence from credible sources, properly integrated", maxPoints: 5 },
    { dimension: "Organization", description: "Logical flow, effective transitions, strong paragraph structure", maxPoints: 5 },
    { dimension: "Style & Voice", description: "Appropriate academic tone, varied sentence structure, word choice", maxPoints: 5 },
  ]);

  const codingRubric = JSON.stringify([
    { dimension: "Correctness", description: "All functions produce correct output for standard and edge cases", maxPoints: 5 },
    { dimension: "Code Quality", description: "Clean, readable code with appropriate naming and structure", maxPoints: 5 },
    { dimension: "Edge Cases", description: "Handles empty arrays, null values, nested structures", maxPoints: 5 },
    { dimension: "Testing", description: "Thoughtful test cases that cover normal and boundary conditions", maxPoints: 5 },
  ]);

  const writingAssignment = await prisma.assignment.upsert({
    where: { id: "assignment-1" },
    update: {},
    create: {
      id: "assignment-1",
      title: "AP Writing: Should AI be used in classrooms?",
      description:
        "Write a 500-word argumentative essay on whether artificial intelligence should be integrated into K-12 classrooms. Take a clear position, support it with evidence, and address counterarguments.",
      type: "WRITING",
      rubric: writingRubric,
      constraints: "500 words minimum. At least 2 sources. Address at least one counterargument.",
      aiMode: "COACH",
      outputWeight: 60,
      effortWeight: 40,
      testerId: tester.id,
    },
  });

  const codingAssignment = await prisma.assignment.upsert({
    where: { id: "assignment-2" },
    update: {},
    create: {
      id: "assignment-2",
      title: "Coding: Array Manipulation Functions",
      description:
        "Implement three functions: (1) removeDuplicates(arr), (2) flattenDeep(arr), (3) groupBy(arr, key). Include edge case handling.",
      type: "CODING",
      rubric: codingRubric,
      constraints: "JavaScript only. No external libraries. Must include tests.",
      aiMode: "COACH",
      outputWeight: 50,
      effortWeight: 50,
      testerId: tester.id,
    },
  });

  // ---- Alice's Writing Session (REVIEWED — the hero story) ----
  const aliceWritingSession = await prisma.session.upsert({
    where: { id: "session-alice-writing" },
    update: {},
    create: {
      id: "session-alice-writing",
      assignmentId: writingAssignment.id,
      learnerId: alice.id,
      status: "REVIEWED",
      reflection:
        "I learned that my initial thesis was too vague and my argument lacked evidence. The AI coach helped me see that I needed specific sources and a counterargument section. I reorganized my essay to lead with evidence and address criticism head-on. The biggest improvement was making my thesis specific and debatable rather than generic.",
      startedAt: new Date("2026-02-19T10:25:00Z"),
      submittedAt: new Date("2026-02-19T11:15:00Z"),
    },
  });

  // Alice's drafts
  const aliceDraft0Content = `AI in classrooms is a topic that many people have opinions about. Some think it is good and some think it is bad.

I think AI should be used in classrooms because it can help students learn. AI tools like ChatGPT can answer questions and explain things. Students can use AI to get help when the teacher is busy.

Some people worry about cheating but I think if we teach students to use AI properly it will be fine. AI is the future and students need to learn how to use it.

In conclusion AI should be used in classrooms because it is helpful and the future.`;

  const aliceDraft1Content = `The integration of artificial intelligence into K-12 classrooms represents one of the most significant shifts in education since the internet. While critics fear AI will undermine learning, the evidence suggests that thoughtful AI integration can personalize education and prepare students for an AI-driven workforce.

AI-powered tutoring systems have shown promising results. According to a 2024 Stanford study, students using AI tutors improved test scores by 15% compared to traditional instruction alone. These systems adapt to individual learning speeds, providing additional practice where students struggle and advancing when they demonstrate mastery.

However, the concern about over-reliance is valid. Students who use AI to generate answers rather than understand concepts may develop shallow knowledge. This is why the implementation approach matters more than the technology itself.

Schools that have successfully integrated AI, such as the Khan Academy pilot program, emphasize AI as a coach rather than an answer machine. Students are taught to use AI for explanation, not completion.

AI belongs in classrooms — but only when paired with clear guidelines that keep learning, not shortcutting, at the center.`;

  const aliceFinalContent = `The integration of artificial intelligence into K-12 classrooms represents one of the most consequential shifts in education since the advent of the internet. While critics argue that AI tools will erode critical thinking and enable academic dishonesty, a growing body of evidence demonstrates that thoughtful AI integration can personalize learning, reduce achievement gaps, and prepare students for an economy where AI literacy is essential.

The strongest argument for classroom AI lies in personalization. A 2024 Stanford Graduate School of Education study found that students using AI-powered adaptive tutoring systems improved standardized test scores by 15% compared to peers receiving traditional instruction alone (Martinez et al., 2024). Unlike a teacher managing thirty students, an AI tutor can identify individual knowledge gaps in real-time, adjusting difficulty and providing targeted practice. For students who struggle silently in large classrooms, this represents a meaningful equity intervention.

Critics raise a legitimate concern: over-reliance on AI may produce students who can prompt effectively but think shallowly. If a student asks an AI to write their essay rather than using it to strengthen their argument, the tool becomes a crutch rather than a scaffold. This risk is real but manageable through intentional design. Schools in the Khan Academy AI pilot program addressed this by configuring AI tools in "coach mode" — the AI asks guiding questions rather than providing direct answers, forcing students to reason through problems themselves.

The counterargument that AI will make learning "too easy" misunderstands the goal. Education has always evolved with technology. Calculators did not destroy mathematical reasoning; they redirected it toward higher-order problem-solving. Similarly, AI can handle routine knowledge retrieval while freeing students to focus on analysis, synthesis, and creative application — the skills that matter most in the modern workforce.

AI belongs in classrooms, but only when implemented with clear pedagogical guardrails that prioritize learning over convenience. The question is no longer whether to integrate AI, but how to do so in a way that strengthens rather than replaces the human capacity to think.`;

  await prisma.draft.upsert({
    where: { id: "draft-alice-w-0" },
    update: {},
    create: {
      id: "draft-alice-w-0",
      sessionId: aliceWritingSession.id,
      version: 0,
      content: aliceDraft0Content,
      isAutoSave: false,
      createdAt: new Date("2026-02-19T10:30:00Z"),
    },
  });

  await prisma.draft.upsert({
    where: { id: "draft-alice-w-1" },
    update: {},
    create: {
      id: "draft-alice-w-1",
      sessionId: aliceWritingSession.id,
      version: 1,
      content: aliceDraft1Content,
      isAutoSave: false,
      createdAt: new Date("2026-02-19T10:45:00Z"),
    },
  });

  await prisma.draft.upsert({
    where: { id: "draft-alice-w-2" },
    update: {},
    create: {
      id: "draft-alice-w-2",
      sessionId: aliceWritingSession.id,
      version: 2,
      content: aliceFinalContent,
      isAutoSave: false,
      createdAt: new Date("2026-02-19T11:10:00Z"),
    },
  });

  // Alice's AI interactions
  const aliceAiInteractions = [
    {
      id: "ai-alice-w-1",
      sessionId: aliceWritingSession.id,
      prompt: "Can you critique my essay so far?",
      response: 'Your thesis is too vague. "AI should be used because it\'s helpful" doesn\'t take a specific enough position. Consider: what specific benefit? For whom? Under what conditions? A stronger thesis would say something like "AI-powered tutoring should be integrated into K-12 classrooms as a personalized learning tool, provided schools implement clear usage guidelines." Also, your essay currently lacks any evidence — you need specific studies or statistics to support your claims.',
      promptType: "critique",
      activeSection: "intro",
      createdAt: new Date("2026-02-19T10:32:00Z"),
    },
    {
      id: "ai-alice-w-2",
      sessionId: aliceWritingSession.id,
      prompt: "What's missing from my argument?",
      response: "You claim AI helps students learn but provide no evidence. Add a specific study or program. Also missing: a counterargument paragraph — addressing criticism strengthens your position. The most common objection is over-reliance or cheating concerns; you should engage with that directly. Your conclusion also just restates the intro rather than adding new insight about the stakes or implications.",
      promptType: "find_gaps",
      activeSection: "body",
      createdAt: new Date("2026-02-19T10:38:00Z"),
    },
    {
      id: "ai-alice-w-3",
      sessionId: aliceWritingSession.id,
      prompt: "How should I reorganize this?",
      response: "Move your strongest evidence (the Stanford study) right after the thesis. Add a full counterargument paragraph before your rebuttal. End with a forward-looking conclusion, not just a restatement. Current structure: thesis → opinion → weak counterargument. Better structure: thesis → evidence → counterargument → rebuttal → implications.",
      promptType: "improve_structure",
      activeSection: "full",
      createdAt: new Date("2026-02-19T10:45:00Z"),
    },
    {
      id: "ai-alice-w-4",
      sessionId: aliceWritingSession.id,
      prompt: "Is my conclusion strong enough?",
      response: 'Your conclusion restates your thesis but doesn\'t add new insight. Try ending with a call to action or a forward-looking statement about the stakes. What happens if schools get this right? What happens if they don\'t? The best conclusions leave the reader with something to think about beyond "AI is good in classrooms."',
      promptType: "custom",
      activeSection: "conclusion",
      createdAt: new Date("2026-02-19T11:05:00Z"),
    },
  ];

  for (const ai of aliceAiInteractions) {
    await prisma.aiInteraction.upsert({
      where: { id: ai.id },
      update: {},
      create: ai,
    });
  }

  // Alice's suggested scores
  const aliceOutputDimensions = JSON.stringify([
    { dimension: "Thesis & Argument", score: 4, maxScore: 5, rationale: "Clear, debatable thesis with logical argument. Could be slightly more nuanced on conditions of implementation.", excerpts: ["AI belongs in classrooms, but only when implemented with clear pedagogical guardrails"] },
    { dimension: "Evidence & Support", score: 4, maxScore: 5, rationale: "Stanford study well-integrated. Khan Academy reference is strong. Could use one more peer-reviewed source.", excerpts: ["A 2024 Stanford Graduate School of Education study found..."] },
    { dimension: "Organization", score: 4, maxScore: 5, rationale: "Logical flow with effective transitions. Counterargument paragraph well-placed before rebuttal.", excerpts: ["Critics raise a legitimate concern...This risk is real but manageable"] },
    { dimension: "Style & Voice", score: 3, maxScore: 5, rationale: "Academic tone appropriate but some sentences are formulaic. Strong vocabulary but sentence openings repeat.", excerpts: [] },
  ]);

  const aliceOutputReceipts = JSON.stringify({
    rubricDeltas: [
      { dimension: "Thesis & Argument", draft0Score: 2, finalScore: 4, delta: 2 },
      { dimension: "Evidence & Support", draft0Score: 1, finalScore: 4, delta: 3 },
      { dimension: "Organization", draft0Score: 2, finalScore: 4, delta: 2 },
      { dimension: "Style & Voice", draft0Score: 2, finalScore: 3, delta: 1 },
    ],
    diffSummary: {
      totalCheckpoints: 3,
      meaningfulRevisions: 3,
      linesAdded: 45,
      linesRemoved: 12,
    },
    promptTraceSummary: {
      totalPrompts: 4,
      promptTypes: { critique: 1, find_gaps: 1, improve_structure: 1, custom: 1 },
      learningOriented: 4,
      directAnswer: 0,
    },
    reflectionExcerpt: "I learned that my initial thesis was too vague and my argument lacked evidence.",
  });

  await prisma.suggestedScore.upsert({
    where: { id: "score-alice-w-output" },
    update: {},
    create: {
      id: "score-alice-w-output",
      sessionId: aliceWritingSession.id,
      type: "OUTPUT",
      dimensions: aliceOutputDimensions,
      totalScore: 15,
      receipts: aliceOutputReceipts,
      confidence: 0.82,
      createdAt: new Date("2026-02-19T11:16:00Z"),
    },
  });

  const aliceEffortDimensions = JSON.stringify([
    { dimension: "Rubric Improvement", score: 9, maxScore: 10, rationale: "Major improvement across all dimensions from Draft 0 (vague, no evidence) to Final (specific, well-sourced, structured)." },
    { dimension: "Meaningful Revisions", score: 7, maxScore: 10, rationale: "3 significant revisions: added evidence, restructured with counterargument, strengthened conclusion." },
    { dimension: "AI Usage Quality", score: 8, maxScore: 10, rationale: "All 4 AI interactions were learning-oriented (critique, gaps, structure, review). No direct-answer requests." },
    { dimension: "Reflection Quality", score: 6, maxScore: 10, rationale: "Identifies specific improvements but could be deeper on what was learned conceptually." },
  ]);

  await prisma.suggestedScore.upsert({
    where: { id: "score-alice-w-effort" },
    update: {},
    create: {
      id: "score-alice-w-effort",
      sessionId: aliceWritingSession.id,
      type: "EFFORT",
      dimensions: aliceEffortDimensions,
      totalScore: 30,
      receipts: "{}",
      confidence: 0.75,
      createdAt: new Date("2026-02-19T11:16:00Z"),
    },
  });

  // Human scores for Alice (Prof. Martinez reviewed)
  const aliceHumanOutputDimensions = JSON.stringify([
    { dimension: "Thesis & Argument", suggestedScore: 4, finalScore: 4, reason: "Agree — strong, debatable thesis" },
    { dimension: "Evidence & Support", suggestedScore: 4, finalScore: 3, reason: "Stanford study is good but Khan Academy reference lacks specificity and isn't peer-reviewed" },
    { dimension: "Organization", suggestedScore: 4, finalScore: 4, reason: "Agree — well structured with effective counterargument placement" },
    { dimension: "Style & Voice", suggestedScore: 3, finalScore: 3, reason: "Agree — could be more polished but appropriate for level" },
  ]);

  await prisma.humanScore.upsert({
    where: { id: "human-alice-w-output" },
    update: {},
    create: {
      id: "human-alice-w-output",
      sessionId: aliceWritingSession.id,
      reviewerId: tester.id,
      type: "OUTPUT",
      dimensions: aliceHumanOutputDimensions,
      totalScore: 14,
      overrideReason: "Adjusted Evidence & Support down: Khan Academy reference is anecdotal, not academic",
      createdAt: new Date("2026-02-19T14:30:00Z"),
    },
  });

  const aliceHumanEffortDimensions = JSON.stringify([
    { dimension: "Rubric Improvement", suggestedScore: 9, finalScore: 9, reason: "" },
    { dimension: "Meaningful Revisions", suggestedScore: 7, finalScore: 7, reason: "" },
    { dimension: "AI Usage Quality", suggestedScore: 8, finalScore: 8, reason: "" },
    { dimension: "Reflection Quality", suggestedScore: 6, finalScore: 6, reason: "" },
  ]);

  await prisma.humanScore.upsert({
    where: { id: "human-alice-w-effort" },
    update: {},
    create: {
      id: "human-alice-w-effort",
      sessionId: aliceWritingSession.id,
      reviewerId: tester.id,
      type: "EFFORT",
      dimensions: aliceHumanEffortDimensions,
      totalScore: 30,
      createdAt: new Date("2026-02-19T14:30:00Z"),
    },
  });

  // Feedback for Alice
  await prisma.feedback.upsert({
    where: { id: "feedback-alice-w" },
    update: {},
    create: {
      id: "feedback-alice-w",
      sessionId: aliceWritingSession.id,
      reviewerId: tester.id,
      strengths: JSON.stringify([
        "Dramatic improvement in thesis clarity from Draft 0 to Final — specific, debatable, and well-supported",
        "Effective use of AI coach for critique and structure — all interactions were learning-oriented, not shortcut-seeking",
      ]),
      improvements: JSON.stringify([
        "Evidence quality could be higher — seek peer-reviewed sources rather than pilot programs without citations",
        "Conclusion could push further beyond restating the thesis — add implications or a call to action",
      ]),
      drillRecommendation: "evidence",
      createdAt: new Date("2026-02-19T14:35:00Z"),
    },
  });

  // ---- Bob's Writing Session (SUBMITTED, not reviewed) ----
  const bobWritingSession = await prisma.session.upsert({
    where: { id: "session-bob-writing" },
    update: {},
    create: {
      id: "session-bob-writing",
      assignmentId: writingAssignment.id,
      learnerId: bob.id,
      status: "SUBMITTED",
      reflection: "I improved my essay by adding a statistic and making my writing more formal.",
      startedAt: new Date("2026-02-19T10:00:00Z"),
      submittedAt: new Date("2026-02-19T11:30:00Z"),
    },
  });

  const bobDraft0Content = `AI should not be used in classrooms because students will cheat. If you give students AI they will just use it to write their papers and they won't learn anything.

Teachers already have enough to deal with and adding AI tools will just make more work for them. They would need training and the schools don't have money for that.

I think we should keep classrooms the way they are and let students learn the traditional way.`;

  const bobFinalContent = `Artificial intelligence in classrooms poses significant risks that outweigh the potential benefits. While proponents argue AI can personalize learning, the reality is that most students will use these tools as shortcuts rather than learning aids.

The primary concern is academic integrity. A 2025 survey by the National Education Association found that 67% of teachers reported an increase in AI-generated submissions since ChatGPT's release. When students can generate essays, solve math problems, and write code with a simple prompt, the incentive to engage deeply with material diminishes.

Additionally, implementing AI requires substantial investment in teacher training and infrastructure that many school districts cannot afford. Rural and underfunded schools would fall further behind, widening the digital divide.

Rather than rushing to adopt AI, schools should focus on strengthening foundational teaching methods and critical thinking skills that AI cannot replace.`;

  await prisma.draft.upsert({
    where: { id: "draft-bob-w-0" },
    update: {},
    create: { id: "draft-bob-w-0", sessionId: bobWritingSession.id, version: 0, content: bobDraft0Content, isAutoSave: false, createdAt: new Date("2026-02-19T10:05:00Z") },
  });

  await prisma.draft.upsert({
    where: { id: "draft-bob-w-1" },
    update: {},
    create: { id: "draft-bob-w-1", sessionId: bobWritingSession.id, version: 1, content: bobFinalContent, isAutoSave: false, createdAt: new Date("2026-02-19T11:20:00Z") },
  });

  const bobAiInteractions = [
    {
      id: "ai-bob-w-1",
      sessionId: bobWritingSession.id,
      prompt: "What do you think of my essay?",
      response: "Your position is clear but one-sided. Academic writing requires addressing counterarguments — what would someone who supports classroom AI say, and how would you respond? Also, you need specific evidence. Statistics or studies carry more weight than assertions.",
      promptType: "critique",
      activeSection: "full",
      createdAt: new Date("2026-02-19T10:30:00Z"),
    },
    {
      id: "ai-bob-w-2",
      sessionId: bobWritingSession.id,
      prompt: "Can you find me a statistic about AI in schools?",
      response: "I can't search the internet, but I can suggest: look for surveys by NEA, Pew Research, or Stanford HAI on AI in education. A strong essay would cite at least 2-3 sources. The National Education Association publishes annual surveys on teaching challenges that might have relevant data.",
      promptType: "custom",
      activeSection: "body",
      createdAt: new Date("2026-02-19T10:45:00Z"),
    },
  ];

  for (const ai of bobAiInteractions) {
    await prisma.aiInteraction.upsert({ where: { id: ai.id }, update: {}, create: ai });
  }

  const bobOutputDimensions = JSON.stringify([
    { dimension: "Thesis & Argument", score: 2, maxScore: 5, rationale: "Position is clear but simplistic. No nuance or acknowledgment of complexity.", excerpts: [] },
    { dimension: "Evidence & Support", score: 2, maxScore: 5, rationale: "One statistic cited but no depth or integration. Claim about NEA survey lacks full citation.", excerpts: [] },
    { dimension: "Organization", score: 3, maxScore: 5, rationale: "Basic three-paragraph structure present. Transitions are abrupt.", excerpts: [] },
    { dimension: "Style & Voice", score: 2, maxScore: 5, rationale: "Informal tone creeps in. Limited sentence variety. Some word choices are imprecise.", excerpts: [] },
  ]);

  const bobOutputReceipts = JSON.stringify({
    rubricDeltas: [
      { dimension: "Thesis & Argument", draft0Score: 1, finalScore: 2, delta: 1 },
      { dimension: "Evidence & Support", draft0Score: 1, finalScore: 2, delta: 1 },
      { dimension: "Organization", draft0Score: 2, finalScore: 3, delta: 1 },
      { dimension: "Style & Voice", draft0Score: 1, finalScore: 2, delta: 1 },
    ],
    diffSummary: { totalCheckpoints: 2, meaningfulRevisions: 1, linesAdded: 8, linesRemoved: 4 },
    promptTraceSummary: { totalPrompts: 2, promptTypes: { critique: 1, custom: 1 }, learningOriented: 1, directAnswer: 1 },
    reflectionExcerpt: "I improved my essay by adding a statistic and making my writing more formal.",
  });

  await prisma.suggestedScore.upsert({
    where: { id: "score-bob-w-output" },
    update: {},
    create: { id: "score-bob-w-output", sessionId: bobWritingSession.id, type: "OUTPUT", dimensions: bobOutputDimensions, totalScore: 9, receipts: bobOutputReceipts, confidence: 0.71, createdAt: new Date("2026-02-19T11:31:00Z") },
  });

  const bobEffortDimensions = JSON.stringify([
    { dimension: "Rubric Improvement", score: 4, maxScore: 10, rationale: "Modest improvement. Added one statistic and improved formality. Core argument unchanged." },
    { dimension: "Meaningful Revisions", score: 3, maxScore: 10, rationale: "1 meaningful revision (adding evidence). Structure barely changed." },
    { dimension: "AI Usage Quality", score: 4, maxScore: 10, rationale: "Only 2 AI interactions. One was learning-oriented, one asked for a direct answer (find me a statistic)." },
    { dimension: "Reflection Quality", score: 2, maxScore: 10, rationale: "Very brief, surface-level reflection. No insight into what was learned conceptually." },
  ]);

  await prisma.suggestedScore.upsert({
    where: { id: "score-bob-w-effort" },
    update: {},
    create: { id: "score-bob-w-effort", sessionId: bobWritingSession.id, type: "EFFORT", dimensions: bobEffortDimensions, totalScore: 13, receipts: "{}", confidence: 0.68, createdAt: new Date("2026-02-19T11:31:00Z") },
  });

  // ---- Alice's Coding Session ----
  const aliceCodingSession = await prisma.session.upsert({
    where: { id: "session-alice-coding" },
    update: {},
    create: {
      id: "session-alice-coding",
      assignmentId: codingAssignment.id,
      learnerId: alice.id,
      status: "SUBMITTED",
      reflection: "I added null checking and rewrote flattenDeep recursively to avoid relying on Array.flat(). The AI helped me think through edge cases I hadn't considered.",
      startedAt: new Date("2026-02-19T13:00:00Z"),
      submittedAt: new Date("2026-02-19T14:00:00Z"),
    },
  });

  const aliceCodeDraft0 = `function removeDuplicates(arr) {
  return [...new Set(arr)];
}

function flattenDeep(arr) {
  return arr.flat(Infinity);
}

function groupBy(arr, key) {
  const result = {};
  for (let item of arr) {
    const k = item[key];
    if (!result[k]) result[k] = [];
    result[k].push(item);
  }
  return result;
}`;

  const aliceCodeFinal = `/**
 * Remove duplicate values from an array.
 * Handles primitives and maintains original order.
 */
function removeDuplicates(arr) {
  if (!Array.isArray(arr)) return [];
  return [...new Set(arr)];
}

/**
 * Recursively flatten a nested array to a single level.
 */
function flattenDeep(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.reduce((acc, val) =>
    Array.isArray(val) ? acc.concat(flattenDeep(val)) : acc.concat(val),
  []);
}

/**
 * Group an array of objects by a specified key.
 */
function groupBy(arr, key) {
  if (!Array.isArray(arr) || typeof key !== 'string') return {};
  return arr.reduce((groups, item) => {
    const value = item[key] ?? 'undefined';
    if (!groups[value]) groups[value] = [];
    groups[value].push(item);
    return groups;
  }, {});
}

// Tests
console.assert(JSON.stringify(removeDuplicates([1,2,2,3])) === JSON.stringify([1,2,3]), 'removeDuplicates basic');
console.assert(removeDuplicates([]).length === 0, 'removeDuplicates empty');
console.assert(JSON.stringify(flattenDeep([1,[2,[3,[4]]]])) === JSON.stringify([1,2,3,4]), 'flattenDeep nested');
console.assert(JSON.stringify(groupBy([{a:1},{a:2},{a:1}],'a')['1']) !== undefined, 'groupBy basic');
console.assert(JSON.stringify(groupBy([],'a')) === JSON.stringify({}), 'groupBy empty');`;

  await prisma.draft.upsert({ where: { id: "draft-alice-c-0" }, update: {}, create: { id: "draft-alice-c-0", sessionId: aliceCodingSession.id, version: 0, content: aliceCodeDraft0, isAutoSave: false, createdAt: new Date("2026-02-19T13:10:00Z") } });
  await prisma.draft.upsert({ where: { id: "draft-alice-c-1" }, update: {}, create: { id: "draft-alice-c-1", sessionId: aliceCodingSession.id, version: 1, content: aliceCodeFinal, isAutoSave: false, createdAt: new Date("2026-02-19T13:50:00Z") } });

  await prisma.aiInteraction.upsert({
    where: { id: "ai-alice-c-1" },
    update: {},
    create: { id: "ai-alice-c-1", sessionId: aliceCodingSession.id, prompt: "What edge cases am I missing?", response: "Good start! A few edge cases to consider: (1) What if arr is not an array — should return [] not crash. (2) For groupBy, what if an item doesn't have the key? (3) For flattenDeep using flat(Infinity), consider whether you want to implement it recursively to show your understanding. Try adding type guards at the top of each function.", promptType: "find_gaps", activeSection: null, createdAt: new Date("2026-02-19T13:30:00Z") },
  });

  const aliceCodingOutputDimensions = JSON.stringify([
    { dimension: "Correctness", score: 5, maxScore: 5, rationale: "All three functions produce correct results for standard and edge cases.", excerpts: [] },
    { dimension: "Code Quality", score: 4, maxScore: 5, rationale: "Clean, well-commented code. Good use of reduce. Minor: variable names could be more descriptive.", excerpts: [] },
    { dimension: "Edge Cases", score: 4, maxScore: 5, rationale: "Handles null inputs and empty arrays. Missing: what if key contains dots for nested access.", excerpts: [] },
    { dimension: "Testing", score: 3, maxScore: 5, rationale: "Good basic test coverage. Missing some boundary conditions (null in array, undefined values).", excerpts: [] },
  ]);

  await prisma.suggestedScore.upsert({
    where: { id: "score-alice-c-output" },
    update: {},
    create: { id: "score-alice-c-output", sessionId: aliceCodingSession.id, type: "OUTPUT", dimensions: aliceCodingOutputDimensions, totalScore: 16, receipts: "{}", confidence: 0.78, createdAt: new Date("2026-02-19T14:01:00Z") },
  });

  // ---- Carol's Coding Session (SUBMITTED) ----
  const carolCodingSession = await prisma.session.upsert({
    where: { id: "session-carol-coding" },
    update: {},
    create: {
      id: "session-carol-coding",
      assignmentId: codingAssignment.id,
      learnerId: carol.id,
      status: "SUBMITTED",
      reflection: "I struggled with flattenDeep and the groupBy edge cases.",
      startedAt: new Date("2026-02-19T13:00:00Z"),
      submittedAt: new Date("2026-02-19T14:30:00Z"),
    },
  });

  const carolCodeFinal = `function removeDuplicates(arr) {
  const seen = [];
  for (let item of arr) {
    if (!seen.includes(item)) seen.push(item);
  }
  return seen;
}

function flattenDeep(arr) {
  let result = [];
  for (let item of arr) {
    if (Array.isArray(item)) {
      result = result.concat(flattenDeep(item));
    } else {
      result.push(item);
    }
  }
  return result;
}

function groupBy(arr, key) {
  const result = {};
  for (let item of arr) {
    const k = item[key];
    if (result[k]) {
      result[k].push(item);
    } else {
      result[k] = [item];
    }
  }
  return result;
}`;

  await prisma.draft.upsert({ where: { id: "draft-carol-c-0" }, update: {}, create: { id: "draft-carol-c-0", sessionId: carolCodingSession.id, version: 0, content: carolCodeFinal, isAutoSave: false, createdAt: new Date("2026-02-19T14:20:00Z") } });

  const carolOutputDimensions = JSON.stringify([
    { dimension: "Correctness", score: 4, maxScore: 5, rationale: "Functions work for standard cases. removeDuplicates is O(n²) but correct.", excerpts: [] },
    { dimension: "Code Quality", score: 3, maxScore: 5, rationale: "Readable but verbose. No comments. removeDuplicates could use Set.", excerpts: [] },
    { dimension: "Edge Cases", score: 2, maxScore: 5, rationale: "No null/type checks. groupBy will fail if item doesn't have the key.", excerpts: [] },
    { dimension: "Testing", score: 1, maxScore: 5, rationale: "No test cases included.", excerpts: [] },
  ]);

  await prisma.suggestedScore.upsert({
    where: { id: "score-carol-c-output" },
    update: {},
    create: { id: "score-carol-c-output", sessionId: carolCodingSession.id, type: "OUTPUT", dimensions: carolOutputDimensions, totalScore: 10, receipts: "{}", confidence: 0.65, createdAt: new Date("2026-02-19T14:31:00Z") },
  });

  console.log("✅ Seed complete:");
  console.log(`   Users: ${tester.name}, ${alice.name}, ${bob.name}, ${carol.name}`);
  console.log(`   Assignments: ${writingAssignment.title}, ${codingAssignment.title}`);
  console.log(`   Sessions: 4 (Alice writing REVIEWED, Bob writing SUBMITTED, Alice coding SUBMITTED, Carol coding SUBMITTED)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
