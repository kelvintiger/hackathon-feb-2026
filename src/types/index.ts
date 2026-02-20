// ---- Enums (mirror Prisma) ----
export type Role = "TESTER" | "LEARNER";
export type AssignmentType = "WRITING" | "CODING" | "DOC";
export type AiMode = "COACH" | "ASSIST" | "OPEN";
export type SessionStatus = "ACTIVE" | "SUBMITTED" | "IN_REVIEW" | "REVIEWED";
export type ScoreType = "OUTPUT" | "EFFORT";

// ---- Rubric ----
export interface RubricLevel {
  score: number;
  label: string;
  description: string;
}

export interface RubricDimension {
  dimension: string;
  description: string;
  maxPoints: number;
  levels?: RubricLevel[];
}

// ---- API Response Types ----
export interface UserSummary {
  id: string;
  name: string;
  role: Role;
}

export interface AssignmentSummary {
  id: string;
  title: string;
  type: AssignmentType;
  aiMode: AiMode;
  outputWeight: number;
  effortWeight: number;
  dueDate: string | null;
  tester: UserSummary;
  sessionCount: number;
  createdAt: string;
  userSession?: { id: string; status: SessionStatus } | null;
}

export interface AssignmentDetail extends AssignmentSummary {
  description: string;
  rubric: RubricDimension[];
  constraints: string | null;
  aiMode: AiMode;
  outputWeight: number;
  effortWeight: number;
}

export interface DraftSummary {
  id: string;
  version: number;
  content: string;
  isAutoSave: boolean;
  source?: "MANUAL" | "AUTOSAVE" | "AI_APPLY";
  createdAt: string;
}

export interface PromptScoreDetail {
  score: number;
  rationale: string;
}

export interface PromptScores {
  engagementScore: number | null;
  criticalThinkingScore: number | null;
  domainKnowledgeScore: number | null;
  revisionIntegrationScore: number | null;
  scoreRationale: {
    engagementQuality: PromptScoreDetail;
    criticalThinking: PromptScoreDetail;
    domainKnowledge: PromptScoreDetail;
    revisionIntegration: PromptScoreDetail;
  } | null;
  knowledgeFacts: string[];
  scoredAt: string | null;
}

export interface AiInteractionSummary {
  id: string;
  prompt: string;
  response: string;
  intent?: AiAgentIntent | null;
  editStatus?: AiEditStatus | null;
  proposal?: AiEditProposal | null;
  appliedDraftId?: string | null;
  appliedAt?: string | null;
  promptType: string | null;
  activeSection: string | null;
  model: string;
  createdAt: string;
  scores?: PromptScores;
}

export type AiAgentIntent = "ask" | "edit";
export type AiEditStatus = "PROPOSED" | "APPLIED" | "REJECTED";

export interface AiEditProposal {
  proposalId: string;
  target?: "selection" | "draft";
  originalSelection?: string;
  summary: string;
  proposedContent: string;
  diffStats?: {
    charsAdded: number;
    charsRemoved: number;
  };
  learningNudge?: string;
}

export interface AiCoachRequest {
  sessionId: string;
  prompt: string;
  promptType?: string;
  intent?: AiAgentIntent;
  activeSection?: string;
  currentContent?: string;
  selection?: string;
  language?: string;
}

export interface AiCoachResponse {
  id: string;
  response: string;
  model: string;
  createdAt: string;
  intent?: AiAgentIntent;
  assistantMessage?: string;
  proposal?: AiEditProposal;
}

export interface ScoreDimension {
  dimension: string;
  score: number;
  maxScore: number;
  rationale: string;
  excerpts?: string[];
}

export interface HumanScoreDimension {
  dimension: string;
  suggestedScore: number;
  finalScore: number;
  reason: string;
}

export interface RubricDelta {
  dimension: string;
  draft0Score: number;
  finalScore: number;
  delta: number;
}

export interface DiffSummary {
  totalCheckpoints: number;
  meaningfulRevisions: number;
  linesAdded: number;
  linesRemoved: number;
}

export interface PromptTraceSummary {
  totalPrompts: number;
  promptTypes: Record<string, number>;
  learningOriented: number;
  directAnswer: number;
}

export interface AgentEditSummary {
  proposedEdits: number;
  appliedEdits: number;
  rejectedEdits: number;
  avgEditSize: number;
  postApplyManualRefinementRate: number;
}

export interface ConversationDimensionAnalysis {
  score: number;
  rationale: string;
  evidence: string[];
}

export interface DomainKnowledgeAnalysis extends ConversationDimensionAnalysis {
  conceptsDemonstrated: string[];
}

export interface AiConversationAnalysis {
  engagementQuality: ConversationDimensionAnalysis;
  criticalThinking: ConversationDimensionAnalysis;
  domainKnowledge: DomainKnowledgeAnalysis;
  revisionIntegration: ConversationDimensionAnalysis;
  overallNarrative: string;
  verdict?: string;
  warningFlags?: string[];
  tagFrequencyMap?: Record<string, number>;
}

export interface ReceiptsData {
  rubricDeltas: RubricDelta[];
  diffSummary: DiffSummary;
  promptTraceSummary: PromptTraceSummary;
  agentEditSummary?: AgentEditSummary;
  reflectionExcerpt: string;
}

export interface SuggestedScoreResponse {
  id: string;
  type: ScoreType;
  dimensions: ScoreDimension[];
  totalScore: number;
  confidence: number | null;
  receipts?: ReceiptsData;
}

export interface ReviewQueueItem {
  sessionId: string;
  learner: UserSummary;
  assignment: { id: string; title: string; type: AssignmentType };
  status: SessionStatus;
  suggestedOutputScore: number | null;
  suggestedEffortScore: number | null;
  confidence: number | null;
  submittedAt: string;
}

export interface EffortQ3ScoreData {
  engagementQuality: number;
  criticalThinking: number;
  domainKnowledge: number;
  revisionIntegration: number;
  totalScore: number;
  scoredInteractions: number;
  totalInteractions: number;
  confidence: number;
  narrative: string | null;
  verdict: string | null;
  warningFlags: string[];
}

export interface ReviewData {
  session: {
    id: string;
    status: SessionStatus;
    reflection: string | null;
    startedAt: string;
    submittedAt: string | null;
  };
  assignment: AssignmentDetail;
  learner: UserSummary;
  finalDraft: DraftSummary | null;
  allDrafts: DraftSummary[];
  aiInteractions: AiInteractionSummary[];
  suggestedScores: {
    output: SuggestedScoreResponse | null;
    effort: SuggestedScoreResponse | null;
  };
  humanScores: {
    output: { dimensions: HumanScoreDimension[]; totalScore: number; overrideReason?: string | null; createdAt: string } | null;
    effort: { dimensions: HumanScoreDimension[]; totalScore: number; overrideReason?: string | null; createdAt: string } | null;
  };
  effortAnalysis: AiConversationAnalysis | null;
  effortQ3Score: EffortQ3ScoreData | null;
  receipts: ReceiptsData | null;
  feedback: {
    strengths: string[];
    improvements: string[];
    drillRecommendation: string | null;
  } | null;
}

export interface DashboardData {
  skillMap: { dimension: string; score: number; maxScore: number; trend: "up" | "down" | "stable" }[];
  focusAreas: { dimension: string; score: number; maxScore: number; action: string; excerpt: string }[];
  drills: { id: string; title: string; prompt: string }[];
  highlightReel: {
    mostImproved: { dimension: string; delta: number } | null;
    bestRevision: { fromDraft: number; toDraft: number; excerpt: string } | null;
    mostHelpfulPromptType: string | null;
  };
}

export interface PercentileData {
  overall: { percentile: number; totalLearners: number };
  output: { percentile: number; totalLearners: number };
  effort: { percentile: number; totalLearners: number };
  distribution: { bins: number[]; counts: number[]; learnerBin: number };
}
