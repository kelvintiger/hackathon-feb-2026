PRD Knowl
1 Product summary
Knowl is an AI powered work IDE plus evaluation layer that helps humans grade skill by measuring both output quality and learning effort. Learners complete work inside Knowl with draft checkpoints and an AI coach. Knowl proposes scores and surfaces transparent receipts. Testers make the final call with manual scoring tools, section level history, and an evidence backed review flow. Learners get a skills dashboard and private percentiles versus peers so they know exactly what to improve.
2 Vision
Skill in the age of AI is not only what you submit. Skill is how you reason, iterate, and improve using tools responsibly. Knowl makes that process measurable and teachable while keeping humans in control.
3 Problem
1 Final output alone is no longer a reliable signal because AI can generate polished work quickly
2 Human graders still need to evaluate reasoning, understanding, and improvement but lack visibility into process
3 Learners want to use AI to learn without being punished or accused
4 Current grading is slow, inconsistent, and dispute prone because there are few receipts
4 Goals
1 Evaluate real skill across writing, coding, and professional docs
2 Reward iteration and learning behaviors, not just polish
3 Make AI use explicit through an in app coach and trace
4 Provide transparent evidence so evaluations are defensible
5 Reduce tester review time via triage and structured reports
6 Help learners improve with a clear dashboard and drills
7 Provide peer percentile context in a healthy way
8 Keep humans as the decision maker through manual scoring and overrides
5 Non goals for this hackathon
1 Full LMS or full IDE replacement
2 Proctoring or surveillance positioning
3 AI detection claims
4 Deep enterprise integrations
5 Identity verification or high stakes credentialing in MVP
6 Users and profiles
6.1 High school student in AP Writing
Writes essays, revises, uses AI as a tutor, wants fairness and clear improvement steps.
6.2 College student in a coding class
Builds solutions with tests, debugs, uses AI for hints and explanation, wants credit for process.
6.3 Accenture consultant creating a client doc
Creates structured memos, uses AI for critique and framing, wants to show rigor and reduce rework.
6.4 Tester
Teacher, TA, manager, recruiter, or reviewer who configures rubrics, reviews receipts, and assigns final scores.
7 Who pays
Education buyers
Schools, teachers, districts, learning platforms
Workforce buyers
Firms and teams producing deliverables, plus hiring teams running take home assessments
8 Positioning
Knowl is decision support for grading skill. It proposes scores and organizes evidence so humans can grade faster and more fairly. It does not replace evaluators.
9 Alignment to the original hackathon rubric
Knowl explicitly targets the judging categories
1 Technical Architecture
Event logging, draft versioning, scoring pipeline, traceability, reproducible reports
2 Functionality and Feasibility
End to end demo for writing and coding with reusable templates for professional docs
3 Presentation
Clear before and after story with receipts, dashboard, and percentiles
4 Business Relevance
Applies to education and workforce evaluation with measurable time savings
5 Customer Value and Impact
Learners get actionable improvement, testers reduce time and disputes, trust increases
6 Innovation and Originality
Effort scoring with receipts, prompt trace, section history, and growth oriented percentiles
10 Core product loop
1 Tester creates an assignment or deliverable template
2 Learner completes work in Knowl with drafts and AI coach
3 Learner submits final plus optional reflection
4 Knowl generates suggested output and effort scores plus receipts
5 Tester reviews and sets final scores using manual tools
6 Learner receives feedback, dashboard insights, drills, and percentiles
7 Iteration continues across tasks and time
11 Key concepts
Assignment template
Prompt, constraints, rubric, allowed AI mode, scoring weights
Session
One learner run that stores drafts and AI events
Draft timeline
Saved checkpoints from Draft 0 to Final
Output score suggested
Rubric based scoring of final artifact
Effort score suggested
Evidence based scoring of improvement and process
Receipts
Diffs, rubric deltas, prompt patterns, reflection, excerpts
Prompt Trace
Timestamped prompts linked to sections and outcomes
Section history
Per section edit history plus git blame style attribution for prompts and drafts
Percentiles
Private comparison versus peers within the same cohort and task type
Skill Passport future
Longitudinal proven skills that can be reused as credentials in the future state
12 Requirements
12.1 Work IDE requirements
1 Workspace types
Writing editor
Coding editor with tests
Doc template mode for professional writing
2 Draft checkpoints
Explicit save checkpoint
Autosave
3 AI coach
Chat that can reference current work
Guided buttons such as critique, find gaps, counterargument, improve structure, explain code, suggest tests
Model label transparency. Optional model choice if time.
4 Activity capture
Draft snapshots and diffs
AI prompt log with timestamps
For coding, test run events if possible
5 Submission
Final submit
Short structured reflection prompt recommended
12.2 Prompt Trace and section level history
Goal is to show how knowledge was reached.
1 Prompt Trace timeline
List of prompts and responses with timestamps and model label
Each prompt is tagged to the active section in the editor
2 Section history
Artifact is split into sections
Writing example thesis, paragraph 1, counterargument, conclusion
Doc example exec summary, key insights, recommendation, risks
Knowl stores section snapshots per checkpoint
3 Blame view
User highlights a sentence or code block and sees
When it first appeared
Which checkpoint introduced it
Which prompts immediately preceded it
How it changed afterward
12.3 Tester setup requirements
1 Create assignment
Prompt, materials, constraints
2 Rubric templates
AP Writing
Coding class
Professional doc
3 Weighting
Output weight
Effort weight
4 AI policy mode
Coach mode, assist mode, open mode
5 Publish link
6 Review settings
Second review required for low confidence submissions optional
12.4 Scoring engine requirements
Knowl outputs suggested scores plus evidence. Humans set final scores.
Output score suggested
1 Score per rubric dimension on a fixed scale
2 Short rationale tied to excerpts
3 Combined suggested output score
Effort score suggested
Effort is a weighted bundle of observable signals. Rubric improvement is dominant to reduce gaming.
Writing effort signals
Rubric improvement Draft 0 to Final
Meaningful revision count using diff thresholds
Learning oriented AI usage classification
Constraint adherence
Reflection quality
Coding effort signals
Correctness progression using tests
Meaningful checkpoints and diffs
Debugging and test behavior if captured
Learning oriented AI usage classification
Explanation quality
Professional doc effort signals
Outline to narrative progression
Logic strengthening signals such as assumptions, evidence, risk section
Learning oriented AI usage classification
Constraint adherence
Receipts requirements
Every suggested score must be backed by
Rubric delta chart across checkpoints
Timeline view
Diff highlights
Prompt Trace summary with examples
Reflection excerpt
12.5 Tester dashboard and manual grading
Principle
Knowl proposes. Humans decide. Every override is recorded with evidence.
Tester dashboard sections
1 Review queue
Submissions list with
Suggested output score
Suggested effort score
Confidence and evidence strength
Flags like low evidence, high discrepancy, minimal iteration
Sort and filter by confidence, discrepancy, or cohort
2 Split view grader
Three pane layout
Left final artifact
Center receipts and timeline
Right scoring controls and notes
3 Manual rubric scoring panel
Per dimension selector and justification
Tester can highlight passages and attach as evidence to a dimension
4 Effort scoring panel
Shows each effort component with
Suggested points
Editable final points
A note field for rationale
Receipts shortcuts such as view diffs, view prompt trace, view reflection
5 Final score confirm and export
Applies weights and shows computed score
Tester can override final combined score with reason
Exports a summary and feedback
Tester review flow
Step 1 Open submission from review queue
Step 2 Read final artifact and score output
Accept or adjust rubric dimensions
Attach evidence highlights
Step 3 Review effort
Inspect timeline, diffs, prompt trace, rubric delta
Adjust effort components as needed
Step 4 Confirm weighted final score
Record any overrides
Step 5 Provide feedback
Two strengths, two improvements, recommended drill
Step 6 Mark reviewed and move to next
Data model additions
HumanScoreOverride
submission id, dimension id, suggested score, final score, reason, evidence ids, reviewer id, timestamp
ReviewStatus
unreviewed, in review, reviewed, needs second review
12.6 Learner dashboard
Goal is to convert evaluation into improvement.
Dashboard sections
1 Skill map
4 to 6 dimensions for the track
Shows current level, trend, what good looks like
2 Top 3 focus areas
Chosen by low score, high weight, percentile gap, stagnation signals
Each focus area includes one action and one example excerpt from the learner’s work
3 Practice drills
One click drills tied to each focus area
Writing drills thesis, counterargument, evidence linkage
Coding drills tests, refactor, explain approach
Doc drills exec summary rewrite, assumptions, risks
4 Highlight reel
Most improved dimension
Best revision moment
Most helpful prompt type
5 Learning plan
Weekly goal and completion progress
12.7 Percentiles and leaderboard
Principles
Private by default. Growth oriented. Not a public rank list unless opted in.
Views
1 Personal percentile card
Overall percentile
Output percentile
Effort percentile
Dimension percentiles
2 Cohort distribution
Histogram view showing where the learner sits without naming others
3 Optional opt in public leaderboard
Alias only
Emphasize badges such as most improved, best effort, best reasoning
Public leaderboard off by default
Computation MVP
Per cohort and assignment type, compute percentile rank from final scores. Handle ties with average rank. Include evidence strength indicator.
13 MVP scope for the hackathon
Build one coherent system and show three templates.
Must have
1 Writing workspace plus AP Writing rubric template
2 Coding workspace with simple tests plus coding rubric template
3 Suggested scoring engine and receipts report
4 Tester dashboard with manual scoring and overrides
5 Learner dashboard with focus areas and drills
6 Personal percentile card plus cohort distribution
7 Prompt Trace with timestamps and basic section tagging
Nice to have
1 Blame view for highlighting a sentence and seeing originating prompt and checkpoint
2 Triage sorting by discrepancy and confidence
3 Report export
14 Success metrics for the demo
1 Tester review time reduced, target 30 percent
2 Rubric delta improvement from Draft 0 to Final is visible and actionable
3 Lower disputes proxy, receipts answer why a score happened
4 Learners complete at least one drill after feedback
5 Evaluators use override at least once to prove humans are in control
15 Risks and mitigations
1 Gaming effort with noisy edits
Rubric improvement dominates, cap iteration points, meaningful diff thresholds
2 Bias in AI suggested scoring
Structured rubrics, receipts, overrides, optional second review for low confidence
3 Leaderboard toxicity
Private by default, distribution view, opt in aliases, reward improvement not rank
4 Workplace privacy
Future state includes retention controls and role based access
16 Demo script
1 Tester creates AP Writing assignment, sets output 60 effort 40
2 Learner writes Draft 0, uses AI coach for critique, revises, submits
3 Show receipts report with rubric delta and prompt trace
4 Tester adjusts at least one dimension and records rationale
5 Show learner dashboard focus areas and drill
6 Show percentile card and cohort distribution
7 Switch to coding template and repeat quickly
8 Close with consultant doc template as configuration proof

One pager core product vs future state
Core product for this hackathon
What it is
A work IDE and grading assistant that captures process evidence and helps humans grade output and effort with transparency.
Included in hackathon build
Writing and coding workspaces
Draft checkpoints and AI coach
Prompt Trace and section history basics
Suggested output and effort scores
Receipts report with diffs and rubric deltas
Tester dashboard with manual scoring and overrides
Learner dashboard with focus areas and drills
Private percentiles and cohort distribution
Immediate value
Faster grading
More consistent grading
Fewer disputes
Clear student improvement guidance
Skill becomes visible beyond final output
Future state out of scope for this hackathon
What it becomes
The skill credential layer across school and work with verified benchmarks and reusable proof of competence.
Future capabilities
Skill Passport
Longitudinal skill profile with evidence strength and best receipts
Benchmark exams
Standardized tasks with strict settings that can waive future screens
More artifact types
Slides, notebooks, design docs, case interviews
Integrations
Canvas, Google Classroom, Google Docs, GitHub, ATS systems
Calibration and quality control
Rubric calibration sets, inter rater reliability tools
Team workflows
Peer review and manager approval chains
Enterprise controls
Retention policies, access controls, audit logs
Future revenue paths
Education licensing per student per term or per course
Workforce seats per month for deliverable quality and review workflows
Hiring assessments per candidate or per benchmark pack
Marketplace for rubric templates, drill libraries, and benchmark tasks


