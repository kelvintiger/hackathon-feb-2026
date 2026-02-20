# Knowl — Demo Script (7 Minutes)

## Setup Before Demo

- [ ] App running (localhost, or Oracle URL if deployed)
- [ ] Browser open with 3 tabs pre-loaded:
  1. Tester view — assignments page
  2. Learner view — workspace (fresh session, with Draft 0 already typed)
  3. Learner view — dashboard (with completed/reviewed data from seed)
- [ ] Clear browser history/autocomplete to avoid distractions
- [ ] Font size at 125-150% zoom for projector readability
- [ ] Demo account logged in (seed data loaded)
- [ ] Pre-cached AI responses ready in DB (seed data scores and AI coach responses) in case Claude API is slow

---

## The Script

### SLIDE: Opening (0:00–0:30) — 30 seconds

**[Show: Title slide or app landing page]**

**Say:**
> "In the age of AI, a polished final submission tells you almost nothing about what someone actually knows. AI can write the essay. AI can write the code. So how do you grade real skill?"
>
> "Knowl is an AI-powered work IDE and evaluation layer that makes the learning process visible — so evaluators can grade both what you submit and how you got there."

---

### ACT 1: Tester Creates Assignment (0:30–1:30) — 1 minute

**[Show: Tester view → Create Assignment page]**

**Do:**
1. Click "New Assignment"
2. Fill in:
   - Title: "AP Writing: Should AI be used in classrooms?"
   - Type: Writing
   - Show the rubric template auto-filling (Thesis, Evidence, Organization, Style)
   - Set weights: Output 60%, Effort 40%
   - AI Mode: Coach
3. Click "Create"

**Say:**
> "A tester — a teacher, TA, or manager — starts by creating an assignment. They pick a rubric template, set how much output versus effort matters, and choose what level of AI help is allowed."
>
> "Notice the 60-40 split. This tells Knowl that 40% of the grade comes from the learning process — not just the final result."

---

### ACT 2: Learner Works with AI Coach (1:30–3:30) — 2 minutes

**[Switch to: Learner workspace tab — fresh session with Draft 0]**

**Do:**
1. Show the workspace: editor on left, AI coach panel on right, draft sidebar
2. Highlight Draft 0 already typed (rough first attempt — pre-typed for speed)
3. Click "Save Checkpoint" → show it appear in draft sidebar as "Draft 0"
4. Open AI Coach panel
5. Click "Critique" guided button
6. Show AI response: specific, constructive feedback on thesis weakness
7. Edit the thesis based on feedback (make a visible improvement)
8. Click "Improve Structure" button
9. Show AI suggesting paragraph reordering
10. Make another edit
11. Click "Save Checkpoint" → Draft 1 appears
12. Show quick final polish, then click "Submit"
13. Type brief reflection: "I strengthened my thesis after AI critique and reorganized for better flow"
14. Confirm submission

**Say:**
> "Now a student opens the assignment and starts writing. Here's their rough first draft."
>
> "They can use the AI coach — but it's not writing for them. Watch: they click 'Critique' and the AI points out their thesis is too vague. The student revises it."
>
> "Every draft checkpoint, every AI interaction, every edit is tracked. This is the evidence trail that makes fair grading possible."
>
> "They submit with a short reflection — and now Knowl goes to work."

---

### ACT 3: Receipts and Scoring (3:30–4:30) — 1 minute

**[Show: Tester Review page — split view for this submission]**

**Do:**
1. Show the three-pane layout: artifact | receipts | scoring
2. Point to suggested scores (output score, effort score)
3. Click through receipts:
   - Rubric Delta Chart: show bars going from low → high across drafts
   - Prompt Trace: show timestamped AI interactions tagged to sections
   - Diff Summary: "3 meaningful revisions, not surface edits"
4. Point to confidence indicator

**Say:**
> "Knowl generates suggested scores with transparent receipts. Look at this rubric delta — the thesis went from a 2 to a 4 across three drafts. That's real improvement."
>
> "The prompt trace shows exactly how the student used AI: they asked for critique, not for the answer. That's learning-oriented usage."
>
> "But here's what matters — Knowl proposes. The human decides."

---

### ACT 4: Tester Override (4:30–5:30) — 1 minute

**[Same page: Scoring panel on right]**

**Do:**
1. Show suggested output score per dimension
2. Adjust ONE dimension down (e.g., Evidence from 4 to 3)
3. Type rationale: "Source quality is weak — blog post, not academic source"
4. Show the effort score panel — adjust one component up with a note
5. Point out the weighted final score updating live
6. Fill quick feedback: 2 strengths, 2 improvements, recommend "evidence drill"
7. Click "Confirm & Complete Review"

**Say:**
> "The tester sees every dimension with the AI's suggested score. They disagree on evidence — this source isn't strong enough. They adjust it down and say why."
>
> "But they bump effort up — this student genuinely improved through revision. Every override is recorded with evidence. No black boxes."
>
> "Two strengths, two improvements, and a drill recommendation. Done."

---

### ACT 5: Learner Dashboard (5:30–6:15) — 45 seconds

**[Switch to: Learner dashboard tab]**

**Do:**
1. Show skill map (radar chart) — point to strong and weak dimensions
2. Show Top 3 Focus Areas — each with an action and excerpt from their work
3. Click a drill (e.g., "Evidence Practice") — show it opens
4. Scroll to highlight reel — "Most Improved: Thesis & Argument (+2 points)"

**Say:**
> "The student gets a skill map showing exactly where they're strong and where to improve. Not a single letter grade — actionable dimensions."
>
> "Focus areas come with specific actions and examples from their own work. And one-click drills to practice their weakest areas."
>
> "This turns evaluation into improvement."

---

### ACT 6: Percentiles (6:15–6:30) — 15 seconds

**[Same dashboard, scroll to percentile section]**

**Do:**
1. Show percentile card: "72nd percentile overall, 85th in effort"
2. Show cohort distribution histogram with the student's position highlighted

**Say:**
> "Private percentiles show where they stand in their cohort — without naming anyone. This student is 72nd overall but 85th in effort. They're working hard, and Knowl sees that."

---

### CLOSE: Vision (6:30–7:00) — 30 seconds

**Say:**
> "Knowl works across assignment types — writing, coding, professional documents. Same rubric engine, same receipts, same human-in-the-loop grading."
>
> "Skill in the age of AI isn't just what you submit. It's how you reason, iterate, and improve. Knowl makes that visible — and keeps humans in control."
>
> "Thank you."

---

## Backup Plans

### If AI Coach is slow to respond:
- Skip the live AI coach interaction
- Say: "The AI coach responds in real-time — we have a response cached here for demo speed"
- Show a pre-existing AI interaction from the seed data

### If the demo runs long:
- Cut: Percentile section (just mention it exists)
- Cut: "Confirm & Complete" click — just show the scoring panel
- Cut: Drill click — just point to it

### If something crashes:
- Refresh the page (Next.js SSR will recover)
- Stay calm, acknowledge it, keep moving: "Live demo! Let me show you this view instead."

---

## Presentation Tips

- **Don't read from notes.** Know the flow cold. Practice 3+ times.
- **Talk to the judges, not the screen.** Glance at the screen to click, then turn back.
- **Pause after key moments.** Let the rubric delta chart and override flow sink in.
- **Use the word "evidence" often.** Judges are evaluating if this is defensible.
- **End strong.** The last 30 seconds should land the thesis: process + output = real skill evaluation.
