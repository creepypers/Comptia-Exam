export type BaseExamId = 'A' | 'B' | 'C';
export type ExamId = BaseExamId | 'MIX';
export type ExamMode = 'exam' | 'practice';
export type DomainNumber = 1 | 2 | 3 | 4 | 5;

export interface MixedExamConfig {
  sourceExams: BaseExamId[];
  questionCount: 25 | 45 | 90 | 'all';
  includePbqs: boolean;
  domainFilter: DomainNumber | 'all' | 'pbq';
}

export interface BaseQuestion {
  id: string;
  examId: BaseExamId;
  number: number;
  domain: DomainNumber;
  objective: string;
  videoUrl: string;
  prompt: string;
}

export interface McqOption {
  letter: string;
  text: string;
}

export interface McqQuestion extends BaseQuestion {
  kind: 'mcq';
  exhibit?: string;
  options: McqOption[];
  selectCount: number;
  correctAnswers: string[];
  correctExplanation: string;
  incorrectExplanations: Record<string, string>;
}

export interface PbqMatchingRow {
  id: string;
  prompt: string;
  correctOption: string;
  explanation: string;
  objective?: string;
  videoUrl?: string;
}

export interface PbqMatchingQuestion extends BaseQuestion {
  kind: 'pbq-matching';
  options: string[];
  allowReuse: boolean;
  rows: PbqMatchingRow[];
}

export interface PbqBucketTarget {
  id: string;
  title: string;
  subtitle?: string;
  expectedCount?: number;
  correctItems: string[];
  explanation: string;
}

export interface PbqBucketQuestion extends BaseQuestion {
  kind: 'pbq-bucket';
  items: string[];
  allItemsUsed: boolean;
  buckets: PbqBucketTarget[];
}

export interface PbqOrderingQuestion extends BaseQuestion {
  kind: 'pbq-ordering';
  items: string[];
  correctOrder: string[];
  explanation: string;
}

export interface FirewallNode {
  name: string;
  ip: string;
}

export interface FirewallRuleEntry {
  sourceIp: string;
  destIp: string;
  protocol: 'TCP' | 'UDP' | 'ICMP' | '';
  port: string;
  action: 'Allow' | 'Block' | '';
}

export interface PbqFirewallConfigRule extends FirewallRuleEntry {
  protocol: 'TCP' | 'UDP';
  action: 'Allow' | 'Block';
  explanation: string;
}

export interface PbqFirewallConfigQuestion extends BaseQuestion {
  kind: 'pbq-firewall-config';
  requirements: string[];
  topology: {
    dmzNodes: FirewallNode[];
    internalNodes: FirewallNode[];
  };
  ipChoices: string[];
  protocolChoices: Array<'TCP' | 'UDP'>;
  portChoices: string[];
  actionChoices: Array<'Allow' | 'Block'>;
  correctRules: PbqFirewallConfigRule[];
}

export interface ReadOnlyFirewallRule {
  ruleNumber: number;
  sourceIp: string;
  destIp: string;
  protocol: string;
  port: string;
  action: 'Allow' | 'Block';
}

export interface PbqFirewallFlowItem {
  id: string;
  description: string;
  correctAction: 'ALLOWED' | 'BLOCKED';
  explanation: string;
}

export interface PbqFirewallFlowQuestion extends BaseQuestion {
  kind: 'pbq-firewall-flow';
  firewallRules: ReadOnlyFirewallRule[];
  flows: PbqFirewallFlowItem[];
}

export type Question =
  | McqQuestion
  | PbqMatchingQuestion
  | PbqBucketQuestion
  | PbqOrderingQuestion
  | PbqFirewallConfigQuestion
  | PbqFirewallFlowQuestion;

export interface ExamData {
  examId: BaseExamId;
  title: string;
  durationMinutes: number;
  totalQuestions: number;
  questions: Question[];
}

export type UserAnswer =
  | { kind: 'mcq'; selected: string[] }
  | { kind: 'pbq-matching'; assignments: Record<string, string> }
  | { kind: 'pbq-bucket'; buckets: Record<string, string[]> }
  | { kind: 'pbq-ordering'; order: string[] }
  | { kind: 'pbq-firewall-config'; rules: FirewallRuleEntry[] }
  | { kind: 'pbq-firewall-flow'; decisions: Record<string, 'ALLOWED' | 'BLOCKED'> };

export type AnswerCompletion = 'unanswered' | 'incomplete' | 'answered';

export interface DomainBreakdown {
  domain: DomainNumber;
  title: string;
  weightPercent: number;
  correct: number;
  total: number;
  percentage: number;
}

export interface QuestionGradeResult {
  questionId: string;
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  subResults?: Record<string, boolean>;
}

export interface ExamGradeReport {
  strictCorrect: number;
  totalQuestions: number;
  partialEarned: number;
  partialMax: number;
  percentage: number;
  scaledScore: number;
  readinessTier: 'needs-study' | 'close' | 'strong' | 'ready';
  domainBreakdown: DomainBreakdown[];
  questionResults: Record<string, QuestionGradeResult>;
}

export type SessionStatus = 'briefing' | 'in_progress' | 'review' | 'completed';

export interface PracticeFilter {
  domain: DomainNumber | 'all' | 'pbq';
}

export interface TextRange {
  start: number;
  end: number;
}

export interface ExamSession {
  sessionId: string;
  examId: ExamId;
  examLabel?: string;
  mode: ExamMode;
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  flaggedIds: string[];
  struckOptions: Record<string, string[]>;
  checkedIds: string[];
  comments?: Record<string, string>;
  highlights?: Record<string, TextRange[]>;
  whiteboardNotes: string;
  startedAt: number;
  remainingSeconds: number;
  totalDurationSeconds?: number;
  lastTickAt: number;
  status: SessionStatus;
  practiceFilter: PracticeFilter;
  mixConfig?: MixedExamConfig;
}

export interface ExamAttemptSummary {
  attemptId: string;
  examId: ExamId;
  examLabel?: string;
  mode: ExamMode;
  completedAt: number;
  durationUsedSeconds: number;
  strictCorrect: number;
  totalQuestions: number;
  percentage: number;
  scaledScore: number;
  domainBreakdown: DomainBreakdown[];
}
