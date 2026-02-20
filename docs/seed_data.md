# Knowl — Seed Data Specification

## Purpose

Seed data pre-populates the database so the demo is instant and tells a compelling story. Judges should see meaningful data the moment they look at any screen.

---

## Users

| ID (placeholder) | Name | Email | Role |
|-------------------|------|-------|------|
| tester-1 | Prof. Martinez | martinez@demo.knowl.dev | TESTER |
| learner-1 | Alice Chen | alice@demo.knowl.dev | LEARNER |
| learner-2 | Bob Kim | bob@demo.knowl.dev | LEARNER |
| learner-3 | Carol Davis | carol@demo.knowl.dev | LEARNER |

---

## Assignments

### Assignment 1: AP Writing

| Field | Value |
|-------|-------|
| Title | AP Writing: Should AI be used in classrooms? |
| Type | WRITING |
| Description | Write a 500-word argumentative essay on whether artificial intelligence should be integrated into K-12 classrooms. Take a clear position, support it with evidence, and address counterarguments. |
| AI Mode | COACH |
| Output Weight | 60 |
| Effort Weight | 40 |
| Rubric | See below |

**Rubric:**
| Dimension | Description | Max Points |
|-----------|-------------|-----------|
| Thesis & Argument | Clear, debatable thesis with logical argument structure | 5 |
| Evidence & Support | Relevant evidence from credible sources, properly integrated | 5 |
| Organization | Logical flow, effective transitions, strong paragraph structure | 5 |
| Style & Voice | Appropriate academic tone, varied sentence structure, word choice | 5 |

### Assignment 2: Coding Challenge

| Field | Value |
|-------|-------|
| Title | Coding: Array Manipulation Functions |
| Type | CODING |
| Description | Implement three functions: (1) `removeDuplicates(arr)` - return array with duplicates removed, (2) `flattenDeep(arr)` - flatten nested arrays, (3) `groupBy(arr, key)` - group array of objects by a key. Include edge case handling. |
| AI Mode | COACH |
| Output Weight | 50 |
| Effort Weight | 50 |
| Rubric | See below |

**Rubric:**
| Dimension | Description | Max Points |
|-----------|-------------|-----------|
| Correctness | All functions produce correct output for standard and edge cases | 5 |
| Code Quality | Clean, readable code with appropriate naming and structure | 5 |
| Edge Cases | Handles empty arrays, null values, nested structures | 5 |
| Testing | Thoughtful test cases that cover normal and boundary conditions | 5 |

---

## Sessions & Drafts

### Alice's Writing Session (REVIEWED — the primary demo story)

**Session status:** REVIEWED

This is the hero story for the demo. Alice starts rough and improves dramatically.

#### Draft 0 (rough — score ~2/5 per dimension)
```
AI in classrooms is a topic that many people have opinions about. Some think it is good and some think it is bad.

I think AI should be used in classrooms because it can help students learn. AI tools like ChatGPT can answer questions and explain things. Students can use AI to get help when the teacher is busy.

Some people worry about cheating but I think if we teach students to use AI properly it will be fine. AI is the future and students need to learn how to use it.

In conclusion AI should be used in classrooms because it is helpful and the future.
```

#### Draft 1 (improved after AI critique — score ~3/5)
```
The integration of artificial intelligence into K-12 classrooms represents one of the most significant shifts in education since the internet. While critics fear AI will undermine learning, the evidence suggests that thoughtful AI integration can personalize education and prepare students for an AI-driven workforce.

AI-powered tutoring systems have shown promising results. According to a 2024 Stanford study, students using AI tutors improved test scores by 15% compared to traditional instruction alone. These systems adapt to individual learning speeds, providing additional practice where students struggle and advancing when they demonstrate mastery.

However, the concern about over-reliance is valid. Students who use AI to generate answers rather than understand concepts may develop shallow knowledge. This is why the implementation approach matters more than the technology itself.

Schools that have successfully integrated AI, such as the Khan Academy pilot program, emphasize AI as a coach rather than an answer machine. Students are taught to use AI for explanation, not completion.

AI belongs in classrooms — but only when paired with clear guidelines that keep learning, not shortcutting, at the center.
```

#### Final Draft (polished — score ~4/5)
```
The integration of artificial intelligence into K-12 classrooms represents one of the most consequential shifts in education since the advent of the internet. While critics argue that AI tools will erode critical thinking and enable academic dishonesty, a growing body of evidence demonstrates that thoughtful AI integration can personalize learning, reduce achievement gaps, and prepare students for an economy where AI literacy is essential.

The strongest argument for classroom AI lies in personalization. A 2024 Stanford Graduate School of Education study found that students using AI-powered adaptive tutoring systems improved standardized test scores by 15% compared to peers receiving traditional instruction alone (Martinez et al., 2024). Unlike a teacher managing thirty students, an AI tutor can identify individual knowledge gaps in real-time, adjusting difficulty and providing targeted practice. For students who struggle silently in large classrooms, this represents a meaningful equity intervention.

Critics raise a legitimate concern: over-reliance on AI may produce students who can prompt effectively but think shallowly. If a student asks an AI to write their essay rather than using it to strengthen their argument, the tool becomes a crutch rather than a scaffold. This risk is real but manageable through intentional design. Schools in the Khan Academy AI pilot program addressed this by configuring AI tools in "coach mode" — the AI asks guiding questions rather than providing direct answers, forcing students to reason through problems themselves.

The counterargument that AI will make learning "too easy" misunderstands the goal. Education has always evolved with technology. Calculators did not destroy mathematical reasoning; they redirected it toward higher-order problem-solving. Similarly, AI can handle routine knowledge retrieval while freeing students to focus on analysis, synthesis, and creative application — the skills that matter most in the modern workforce.

AI belongs in classrooms, but only when implemented with clear pedagogical guardrails that prioritize learning over convenience. The question is no longer whether to integrate AI, but how to do so in a way that strengthens rather than replaces the human capacity to think.
```

#### AI Interactions (4 interactions)

| # | Prompt Type | Prompt | Active Section | Response Summary |
|---|------------|--------|----------------|-----------------|
| 1 | critique | "Can you critique my essay so far?" | intro | "Your thesis is too vague. 'AI should be used because it's helpful' doesn't take a specific enough position. Consider: what specific benefit? For whom? Under what conditions?" |
| 2 | find_gaps | "What's missing from my argument?" | body | "You claim AI helps students learn but provide no evidence. Add a specific study or program. Also missing: a counterargument paragraph — addressing criticism strengthens your position." |
| 3 | improve_structure | "How should I reorganize this?" | full | "Move your strongest evidence (the Stanford study) right after the thesis. Add a full counterargument paragraph before your rebuttal. End with a forward-looking conclusion, not just a restatement." |
| 4 | custom | "Is my conclusion strong enough?" | conclusion | "Your conclusion restates your thesis but doesn't add new insight. Try ending with a call to action or a forward-looking statement about the stakes: what happens if we get this right vs. wrong?" |

#### Reflection
"I learned that my initial thesis was too vague and my argument lacked evidence. The AI coach helped me see that I needed specific sources and a counterargument section. I reorganized my essay to lead with evidence and address criticism head-on. The biggest improvement was making my thesis specific and debatable rather than generic."

---

### Bob's Writing Session (SUBMITTED, not yet reviewed)

**Session status:** SUBMITTED

Bob shows less improvement — provides contrast for percentile comparison.

#### Draft 0
```
AI should not be used in classrooms because students will cheat. If you give students AI they will just use it to write their papers and they won't learn anything.

Teachers already have enough to deal with and adding AI tools will just make more work for them. They would need training and the schools don't have money for that.

I think we should keep classrooms the way they are and let students learn the traditional way.
```

#### Final Draft (modest improvement — score ~2.5/5)
```
Artificial intelligence in classrooms poses significant risks that outweigh the potential benefits. While proponents argue AI can personalize learning, the reality is that most students will use these tools as shortcuts rather than learning aids.

The primary concern is academic integrity. A 2025 survey by the National Education Association found that 67% of teachers reported an increase in AI-generated submissions since ChatGPT's release. When students can generate essays, solve math problems, and write code with a simple prompt, the incentive to engage deeply with material diminishes.

Additionally, implementing AI requires substantial investment in teacher training and infrastructure that many school districts cannot afford. Rural and underfunded schools would fall further behind, widening the digital divide.

Rather than rushing to adopt AI, schools should focus on strengthening foundational teaching methods and critical thinking skills that AI cannot replace.
```

#### AI Interactions (2 interactions — fewer than Alice)

| # | Prompt Type | Prompt | Response Summary |
|---|------------|--------|-----------------|
| 1 | critique | "What do you think of my essay?" | "Your position is clear but one-sided. Academic writing requires addressing counterarguments. Also, you need specific evidence — statistics or studies — not just assertions." |
| 2 | custom | "Can you find me a statistic about AI in schools?" | "I can't search the internet, but I can suggest: look for surveys by NEA, Pew Research, or Stanford HAI on AI in education. A strong essay would cite at least 2-3 sources." |

#### Reflection
"I improved my essay by adding a statistic and making my writing more formal."

---

### Alice's Coding Session (SUBMITTED, not yet reviewed)

**Session status:** SUBMITTED

#### Draft 0
```javascript
function removeDuplicates(arr) {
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
}
```

#### Final Draft
```javascript
/**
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
 * Returns an object where keys are unique values of the specified property.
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
console.assert(
  JSON.stringify(removeDuplicates([1, 2, 2, 3])) === JSON.stringify([1, 2, 3]),
  'removeDuplicates basic'
);
console.assert(
  removeDuplicates([]).length === 0,
  'removeDuplicates empty'
);
console.assert(
  JSON.stringify(flattenDeep([1, [2, [3, [4]]]])) === JSON.stringify([1, 2, 3, 4]),
  'flattenDeep nested'
);
console.assert(
  JSON.stringify(Object.keys(groupBy([{a:1},{a:2},{a:1}], 'a'))) === JSON.stringify(['1','2']),
  'groupBy basic'
);
console.assert(
  JSON.stringify(groupBy([], 'a')) === JSON.stringify({}),
  'groupBy empty'
);
```

---

## Pre-generated Scores

### Alice's Writing — Suggested Output Score
| Dimension | Score | Max | Rationale |
|-----------|-------|-----|-----------|
| Thesis & Argument | 4 | 5 | Clear, debatable thesis. Could be slightly more nuanced. |
| Evidence & Support | 4 | 5 | Stanford study well-integrated. Khan Academy reference is strong. Could use one more source. |
| Organization | 4 | 5 | Logical flow with effective transitions. Counterargument paragraph well-placed. |
| Style & Voice | 3 | 5 | Academic tone appropriate but some sentences are formulaic. |
| **Total** | **15** | **20** | |

### Alice's Writing — Suggested Effort Score
| Dimension | Score | Max | Rationale |
|-----------|-------|-----|-----------|
| Rubric Improvement | 9 | 10 | Major improvement across all dimensions from Draft 0 (vague, no evidence) to Final (specific, well-sourced) |
| Meaningful Revisions | 7 | 10 | 3 significant revisions: added evidence, restructured, strengthened conclusion |
| AI Usage Quality | 8 | 10 | All 4 AI interactions were learning-oriented (critique, gaps, structure, review). No direct-answer requests. |
| Reflection Quality | 6 | 10 | Identifies specific improvements but could be deeper on what was learned conceptually |
| **Total** | **30** | **40** | |

### Alice's Writing — Weighted Final
- Output: 15/20 × 60% = 45 points
- Effort: 30/40 × 40% = 30 points
- **Combined: 75/100**

### Bob's Writing — Suggested Output Score
| Dimension | Score | Max | Rationale |
|-----------|-------|-----|-----------|
| Thesis & Argument | 2 | 5 | Position is clear but simplistic. No nuance. |
| Evidence & Support | 2 | 5 | One statistic cited. No depth or integration of evidence. |
| Organization | 3 | 5 | Basic structure present. Transitions are abrupt. |
| Style & Voice | 2 | 5 | Informal tone creeps in. Limited sentence variety. |
| **Total** | **9** | **20** | |

### Bob's Writing — Suggested Effort Score
| Dimension | Score | Max | Rationale |
|-----------|-------|-----|-----------|
| Rubric Improvement | 4 | 10 | Modest improvement. Added one statistic and improved formality. Core argument unchanged. |
| Meaningful Revisions | 3 | 10 | 1 meaningful revision (adding evidence). Structure barely changed. |
| AI Usage Quality | 4 | 10 | Only 2 AI interactions. One was learning-oriented, one asked for a direct answer. |
| Reflection Quality | 2 | 10 | Very brief, surface-level reflection. |
| **Total** | **13** | **40** | |

### Bob's Writing — Weighted Final
- Output: 9/20 × 60% = 27 points
- Effort: 13/40 × 40% = 13 points
- **Combined: 40/100**

---

## Human Scores (Tester has reviewed Alice's writing)

Prof. Martinez reviewed Alice's submission:

### Output Score Overrides
| Dimension | Suggested | Final | Reason |
|-----------|-----------|-------|--------|
| Thesis & Argument | 4 | 4 | Agree — strong thesis |
| Evidence & Support | 4 | 3 | Stanford study is good but Khan Academy reference lacks specificity |
| Organization | 4 | 4 | Agree — well structured |
| Style & Voice | 3 | 3 | Agree — could be more polished |
| **Total** | **15** | **14** | |

### Effort Score (accepted as-is)
No overrides. Total: 30/40.

### Feedback
- **Strengths:** "Dramatic improvement in thesis clarity from Draft 0", "Effective use of AI for critique — asked good questions"
- **Improvements:** "Evidence quality could be higher — seek peer-reviewed sources", "Conclusion could push further beyond restating the thesis"
- **Drill recommendation:** "evidence" (Evidence & Citation Practice)

---

## Percentile Data (for Alice on AP Writing)

With 3 learners (Alice: 75, Bob: 40, Carol: 62):
- Alice overall percentile: **83** (top of 3)
- Alice output percentile: **83**
- Alice effort percentile: **100** (highest effort score)
- Distribution bins: [0-25: 0, 25-50: 1 (Bob), 50-75: 1 (Carol), 75-100: 1 (Alice)]
