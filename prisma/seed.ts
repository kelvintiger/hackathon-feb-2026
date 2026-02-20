import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Clearing existing data...");

  // Delete in dependency order
  await prisma.feedback.deleteMany();
  await prisma.humanScore.deleteMany();
  await prisma.suggestedScore.deleteMany();
  await prisma.aiInteraction.deleteMany();
  await prisma.draft.deleteMany();
  await prisma.session.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.user.deleteMany();

  console.log("Seeding database...");

  // ---- Users ----
  const tester = await prisma.user.create({
    data: {
      id: "tester-1",
      name: "Prof. Martinez",
      email: "martinez@demo.knowl.dev",
      role: "TESTER",
    },
  });

  const alice = await prisma.user.create({
    data: {
      id: "learner-1",
      name: "Alice Chen",
      email: "alice@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  const bob = await prisma.user.create({
    data: {
      id: "learner-2",
      name: "Bob Kim",
      email: "bob@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  const carol = await prisma.user.create({
    data: {
      id: "learner-3",
      name: "Carol Davis",
      email: "carol@demo.knowl.dev",
      role: "LEARNER",
    },
  });

  // ---- Assignments ----
  const writingRubric = JSON.stringify([
    {
      dimension: "Thesis & Argument", description: "Clear, debatable thesis with logical argument structure", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "No discernible thesis; argument absent or incoherent" },
        { score: 1, label: "Vague", description: "Thesis present but vague or undebatable; argument hard to follow" },
        { score: 2, label: "Weak", description: "Thesis identifiable but weak; argument partially developed" },
        { score: 3, label: "Clear", description: "Clear thesis; argument is logical with minor gaps" },
        { score: 4, label: "Strong", description: "Strong, debatable thesis; well-structured argument with good flow" },
        { score: 5, label: "Exceptional", description: "Exceptional thesis; nuanced, compelling argument throughout" },
      ],
    },
    {
      dimension: "Evidence & Support", description: "Relevant evidence from credible sources, properly integrated", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "No evidence or sources cited" },
        { score: 1, label: "Minimal", description: "One weak or poorly integrated source; mostly assertions" },
        { score: 2, label: "Partial", description: "Some evidence present but superficial or poorly attributed" },
        { score: 3, label: "Adequate", description: "At least one credible source; generally integrated but could be stronger" },
        { score: 4, label: "Proficient", description: "Multiple relevant sources; well-integrated with clear relevance" },
        { score: 5, label: "Exemplary", description: "Strong, varied evidence from credible sources; seamlessly woven into argument" },
      ],
    },
    {
      dimension: "Organization", description: "Logical flow, effective transitions, strong paragraph structure", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "No discernible structure; ideas are scattered" },
        { score: 1, label: "Minimal", description: "Minimal structure; transitions absent; hard to follow" },
        { score: 2, label: "Basic", description: "Basic paragraph structure; transitions weak or formulaic" },
        { score: 3, label: "Adequate", description: "Logical flow with minor structural gaps; transitions present" },
        { score: 4, label: "Proficient", description: "Clear logical progression; effective transitions; strong intro and conclusion" },
        { score: 5, label: "Exemplary", description: "Masterful organization; ideas build naturally; transitions enhance argument" },
      ],
    },
    {
      dimension: "Style & Voice", description: "Appropriate academic tone, varied sentence structure, word choice", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "Informal or incomprehensible; no academic voice" },
        { score: 1, label: "Minimal", description: "Mostly informal; limited vocabulary; little sentence variety" },
        { score: 2, label: "Developing", description: "Some academic tone; repetitive sentence patterns; imprecise word choice" },
        { score: 3, label: "Adequate", description: "Generally appropriate tone; some sentence variety; mostly clear word choice" },
        { score: 4, label: "Proficient", description: "Consistent academic voice; varied structure; precise vocabulary" },
        { score: 5, label: "Exemplary", description: "Sophisticated, compelling voice; varied and elegant sentences; excellent word choice" },
      ],
    },
  ]);

  const codingRubric = JSON.stringify([
    {
      dimension: "Correctness", description: "All functions produce correct output for standard and edge cases", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "Functions do not run or produce completely wrong output" },
        { score: 1, label: "Minimal", description: "Functions run but fail most test cases" },
        { score: 2, label: "Partial", description: "Functions pass some cases; major failures on edge or standard inputs" },
        { score: 3, label: "Adequate", description: "Most standard cases pass; some edge cases fail" },
        { score: 4, label: "Proficient", description: "All standard cases pass; minor edge case issues" },
        { score: 5, label: "Exemplary", description: "All functions correct for standard and edge cases; robust output" },
      ],
    },
    {
      dimension: "Code Quality", description: "Clean, readable code with appropriate naming and structure", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "Code is unreadable or completely unstructured" },
        { score: 1, label: "Minimal", description: "Poor naming; no structure; hard to understand" },
        { score: 2, label: "Developing", description: "Some readable sections; inconsistent naming or structure" },
        { score: 3, label: "Adequate", description: "Generally clean; minor naming or style issues" },
        { score: 4, label: "Proficient", description: "Clean, well-named; logical structure; mostly idiomatic" },
        { score: 5, label: "Exemplary", description: "Highly readable; excellent naming; professional-quality structure" },
      ],
    },
    {
      dimension: "Edge Cases", description: "Handles empty arrays, null values, nested structures", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "No edge case handling; crashes on empty or null input" },
        { score: 1, label: "Minimal", description: "Handles one edge case; most others unaddressed" },
        { score: 2, label: "Partial", description: "Some edge cases covered; important ones missing" },
        { score: 3, label: "Adequate", description: "Most common edge cases handled; minor gaps" },
        { score: 4, label: "Proficient", description: "Handles empty, null, and nested cases well" },
        { score: 5, label: "Exemplary", description: "Comprehensive edge case handling; defensive and robust" },
      ],
    },
    {
      dimension: "Testing", description: "Thoughtful test cases that cover normal and boundary conditions", maxPoints: 5,
      levels: [
        { score: 0, label: "None", description: "No tests included" },
        { score: 1, label: "Minimal", description: "One or two trivial tests; no boundary coverage" },
        { score: 2, label: "Partial", description: "Some tests; mostly happy-path; missing boundary conditions" },
        { score: 3, label: "Adequate", description: "Good basic coverage; some boundary tests present" },
        { score: 4, label: "Proficient", description: "Solid test suite covering normal and several boundary cases" },
        { score: 5, label: "Exemplary", description: "Comprehensive tests; boundary, edge, and null cases all covered" },
      ],
    },
  ]);

  const writingAssignment = await prisma.assignment.create({
    data: {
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

  const codingAssignment = await prisma.assignment.create({
    data: {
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

  // ============================================================
  // Alice's Writing Session — 4 AI interactions
  // ============================================================
  const aliceWritingSession = await prisma.session.create({
    data: {
      id: "session-alice-writing",
      assignmentId: writingAssignment.id,
      learnerId: alice.id,
      status: "SUBMITTED",
      reflection:
        "I learned that my initial thesis was too vague and my argument lacked evidence. The AI coach helped me see that I needed specific sources and a counterargument section. I reorganized my essay to lead with evidence and address criticism head-on. The biggest improvement was making my thesis specific and debatable rather than generic.",
      startedAt: new Date("2026-02-19T10:25:00Z"),
      submittedAt: new Date("2026-02-19T11:15:00Z"),
    },
  });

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

  await prisma.draft.create({ data: { id: "draft-alice-w-0", sessionId: aliceWritingSession.id, version: 0, content: aliceDraft0Content, isAutoSave: false, createdAt: new Date("2026-02-19T10:30:00Z") } });
  await prisma.draft.create({ data: { id: "draft-alice-w-1", sessionId: aliceWritingSession.id, version: 1, content: aliceDraft1Content, isAutoSave: false, createdAt: new Date("2026-02-19T10:45:00Z") } });
  await prisma.draft.create({ data: { id: "draft-alice-w-2", sessionId: aliceWritingSession.id, version: 2, content: aliceFinalContent, isAutoSave: false, createdAt: new Date("2026-02-19T11:10:00Z") } });

  // Prompt history — scores left null; generate-scores.ts will score them at generation time
  await prisma.aiInteraction.create({ data: { id: "ai-alice-w-1", sessionId: aliceWritingSession.id, prompt: "Can you critique my essay so far?", response: "Your thesis is too vague. \"AI should be used because it's helpful\" doesn't take a specific enough position. Consider: what specific benefit? For whom? Under what conditions? A stronger thesis would say something like \"AI-powered tutoring should be integrated into K-12 classrooms as a personalized learning tool, provided schools implement clear usage guidelines.\" Also, your essay currently lacks any evidence — you need specific studies or statistics to support your claims.", promptType: "critique", activeSection: "intro", model: "seed", createdAt: new Date("2026-02-19T10:32:00Z") } });
  await prisma.aiInteraction.create({ data: { id: "ai-alice-w-2", sessionId: aliceWritingSession.id, prompt: "What's missing from my argument?", response: "You claim AI helps students learn but provide no evidence. Add a specific study or program. Also missing: a counterargument paragraph — addressing criticism strengthens your position. The most common objection is over-reliance or cheating concerns; you should engage with that directly. Your conclusion also just restates the intro rather than adding new insight about the stakes or implications.", promptType: "find_gaps", activeSection: "body", model: "seed", createdAt: new Date("2026-02-19T10:38:00Z") } });
  await prisma.aiInteraction.create({ data: { id: "ai-alice-w-3", sessionId: aliceWritingSession.id, prompt: "How should I reorganize this?", response: "Move your strongest evidence (the Stanford study) right after the thesis. Add a full counterargument paragraph before your rebuttal. End with a forward-looking conclusion, not just a restatement. Current structure: thesis → opinion → weak counterargument. Better structure: thesis → evidence → counterargument → rebuttal → implications.", promptType: "improve_structure", activeSection: "full", model: "seed", createdAt: new Date("2026-02-19T10:45:00Z") } });
  await prisma.aiInteraction.create({ data: { id: "ai-alice-w-4", sessionId: aliceWritingSession.id, prompt: "Is my conclusion strong enough?", response: "Your conclusion restates your thesis but doesn't add new insight. Try ending with a call to action or a forward-looking statement about the stakes. What happens if schools get this right? What happens if they don't? The best conclusions leave the reader with something to think about beyond \"AI is good in classrooms.\"", promptType: "custom", activeSection: "conclusion", model: "seed", createdAt: new Date("2026-02-19T11:05:00Z") } });

  // ============================================================
  // Bob's Writing Session — 2 AI interactions
  // ============================================================
  const bobWritingSession = await prisma.session.create({
    data: {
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

  await prisma.draft.create({ data: { id: "draft-bob-w-0", sessionId: bobWritingSession.id, version: 0, content: bobDraft0Content, isAutoSave: false, createdAt: new Date("2026-02-19T10:05:00Z") } });
  await prisma.draft.create({ data: { id: "draft-bob-w-1", sessionId: bobWritingSession.id, version: 1, content: bobFinalContent, isAutoSave: false, createdAt: new Date("2026-02-19T11:20:00Z") } });

  await prisma.aiInteraction.create({ data: { id: "ai-bob-w-1", sessionId: bobWritingSession.id, prompt: "What do you think of my essay?", response: "Your position is clear but one-sided. Academic writing requires addressing counterarguments — what would someone who supports classroom AI say, and how would you respond? Also, you need specific evidence. Statistics or studies carry more weight than assertions.", promptType: "critique", activeSection: "full", model: "seed", createdAt: new Date("2026-02-19T10:30:00Z") } });
  await prisma.aiInteraction.create({ data: { id: "ai-bob-w-2", sessionId: bobWritingSession.id, prompt: "Can you find me a statistic about AI in schools?", response: "I can't search the internet, but I can suggest: look for surveys by NEA, Pew Research, or Stanford HAI on AI in education. A strong essay would cite at least 2-3 sources. The National Education Association publishes annual surveys on teaching challenges that might have relevant data.", promptType: "custom", activeSection: "body", model: "seed", createdAt: new Date("2026-02-19T10:45:00Z") } });

  // ============================================================
  // Alice's Coding Session — 1 AI interaction
  // ============================================================
  const aliceCodingSession = await prisma.session.create({
    data: {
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

  await prisma.draft.create({ data: { id: "draft-alice-c-0", sessionId: aliceCodingSession.id, version: 0, content: aliceCodeDraft0, isAutoSave: false, createdAt: new Date("2026-02-19T13:10:00Z") } });
  await prisma.draft.create({ data: { id: "draft-alice-c-1", sessionId: aliceCodingSession.id, version: 1, content: aliceCodeFinal, isAutoSave: false, createdAt: new Date("2026-02-19T13:50:00Z") } });

  await prisma.aiInteraction.create({ data: { id: "ai-alice-c-1", sessionId: aliceCodingSession.id, prompt: "What edge cases am I missing?", response: "Good start! A few edge cases to consider: (1) What if arr is not an array — should return [] not crash. (2) For groupBy, what if an item doesn't have the key? (3) For flattenDeep using flat(Infinity), consider whether you want to implement it recursively to show your understanding. Try adding type guards at the top of each function.", promptType: "find_gaps", activeSection: null, model: "seed", createdAt: new Date("2026-02-19T13:30:00Z") } });

  // ============================================================
  // Carol's Coding Session — no AI interactions
  // ============================================================
  const carolCodingSession = await prisma.session.create({
    data: {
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

  await prisma.draft.create({ data: { id: "draft-carol-c-0", sessionId: carolCodingSession.id, version: 0, content: carolCodeFinal, isAutoSave: false, createdAt: new Date("2026-02-19T14:20:00Z") } });

  console.log("✅ Seed complete:");
  console.log(`   Users: ${tester.name}, ${alice.name}, ${bob.name}, ${carol.name}`);
  console.log(`   Assignments: ${writingAssignment.title}, ${codingAssignment.title}`);
  console.log(`   Sessions: 4 (Alice writing, Bob writing, Alice coding, Carol coding) — all SUBMITTED`);
  console.log(`   AI interactions (unscored): 4 + 2 + 1 + 0 = 7`);
  console.log(`   Run POST /api/scoring/generate for each session to populate scores.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
