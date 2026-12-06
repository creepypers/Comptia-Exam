import { describe, expect, it } from 'vitest';
import { EXAMS } from '../../data/exams';
import { gradeExam, gradeQuestion, isQuestionAnswered } from '../scoring';
import type {
  McqQuestion,
  PbqBucketQuestion,
  PbqFirewallConfigQuestion,
  PbqFirewallFlowQuestion,
  PbqMatchingQuestion,
  PbqOrderingQuestion,
  UserAnswer,
} from '../../types/exam';

describe('scoring engine', () => {
  const a6 = EXAMS.A.questions.find((q) => q.id === 'A6') as McqQuestion;
  const a14 = EXAMS.A.questions.find((q) => q.id === 'A14') as McqQuestion;
  const a1 = EXAMS.A.questions.find((q) => q.id === 'A1') as PbqMatchingQuestion;
  const a2 = EXAMS.A.questions.find((q) => q.id === 'A2') as PbqBucketQuestion;
  const a5 = EXAMS.A.questions.find((q) => q.id === 'A5') as PbqFirewallConfigQuestion;
  const b3 = EXAMS.B.questions.find((q) => q.id === 'B3') as PbqOrderingQuestion;
  const c1 = EXAMS.C.questions.find((q) => q.id === 'C1') as PbqFirewallFlowQuestion;

  it('tracks unanswered, incomplete, and answered states accurately', () => {
    expect(isQuestionAnswered(a6, undefined)).toBe('unanswered');
    expect(isQuestionAnswered(a6, { kind: 'mcq', selected: [] })).toBe('unanswered');
    expect(isQuestionAnswered(a6, { kind: 'mcq', selected: ['B'] })).toBe('answered');

    expect(isQuestionAnswered(a14, { kind: 'mcq', selected: ['A', 'E'] })).toBe('incomplete');
    expect(isQuestionAnswered(a14, { kind: 'mcq', selected: ['A', 'E', 'G'] })).toBe('answered');

    expect(isQuestionAnswered(a1, { kind: 'pbq-matching', assignments: { 'A1-1': 'Vishing' } })).toBe('incomplete');
    expect(
      isQuestionAnswered(a1, {
        kind: 'pbq-matching',
        assignments: {
          'A1-1': 'Vishing',
          'A1-2': 'Injection',
          'A1-3': 'On-path',
          'A1-4': 'DDoS',
          'A1-5': 'Keylogger',
        },
      })
    ).toBe('answered');
  });

  it('grades single and multi-select MCQs accurately', () => {
    expect(gradeQuestion(a6, { kind: 'mcq', selected: ['B'] }).isCorrect).toBe(true);
    expect(gradeQuestion(a6, { kind: 'mcq', selected: ['A'] }).isCorrect).toBe(false);

    expect(gradeQuestion(a14, { kind: 'mcq', selected: ['G', 'A', 'E'] }).isCorrect).toBe(true);
    expect(gradeQuestion(a14, { kind: 'mcq', selected: ['A', 'E'] }).isCorrect).toBe(false);
  });

  it('grades pbq-matching with partial credit tracking', () => {
    const partial = gradeQuestion(a1, {
      kind: 'pbq-matching',
      assignments: {
        'A1-1': 'Vishing',
        'A1-2': 'Injection',
        'A1-3': 'Rootkit',
        'A1-4': 'DDoS',
        'A1-5': 'Keylogger',
      },
    });
    expect(partial.isCorrect).toBe(false);
    expect(partial.earnedPoints).toBe(4);
    expect(partial.maxPoints).toBe(5);
  });

  it('grades pbq-bucket order-independently within each bucket', () => {
    const res = gradeQuestion(a2, {
      kind: 'pbq-bucket',
      buckets: {
        'A2-outside': ['Lighting', 'Fencing'],
        'A2-reception': ['Access control vestibule', 'Security guard'],
        'A2-datacenter': ['Biometrics', 'Access badge'],
        'A2-server': ['Authentication token'],
      },
    });
    expect(res.isCorrect).toBe(true);
    expect(res.earnedPoints).toBe(4);
  });

  it('grades pbq-ordering (B3) exact sequence', () => {
    const ok = gradeQuestion(b3, { kind: 'pbq-ordering', order: b3.correctOrder });
    expect(ok.isCorrect).toBe(true);
    const bad = gradeQuestion(b3, { kind: 'pbq-ordering', order: [...b3.correctOrder].reverse() });
    expect(bad.isCorrect).toBe(false);
  });

  it('grades pbq-firewall-config (A5) order-independently across the 3 rules', () => {
    const reversedRules = [...a5.correctRules].reverse().map((r) => ({
      sourceIp: r.sourceIp,
      destIp: r.destIp,
      protocol: r.protocol,
      port: r.port,
      action: r.action,
    }));
    const res = gradeQuestion(a5, { kind: 'pbq-firewall-config', rules: reversedRules });
    expect(res.isCorrect).toBe(true);
    expect(res.earnedPoints).toBe(3);
  });

  it('grades pbq-firewall-flow (C1)', () => {
    const decisions: Record<string, 'ALLOWED' | 'BLOCKED'> = {};
    for (const f of c1.flows) decisions[f.id] = f.correctAction;
    const res = gradeQuestion(c1, { kind: 'pbq-firewall-flow', decisions });
    expect(res.isCorrect).toBe(true);
    expect(res.earnedPoints).toBe(6);
  });

  it('computes full exam report, scaled score, and domain breakdown', () => {
    const answers: Record<string, UserAnswer> = {};
    for (const q of EXAMS.A.questions) {
      if (q.kind === 'mcq') {
        answers[q.id] = { kind: 'mcq', selected: q.correctAnswers };
      }
    }
    const report = gradeExam(EXAMS.A.questions, answers);
    expect(report.strictCorrect).toBe(85);
    expect(report.totalQuestions).toBe(90);
    expect(report.percentage).toBe(94);
    expect(report.scaledScore).toBeGreaterThanOrEqual(800);
    expect(report.readinessTier).toBe('ready');
    expect(report.domainBreakdown).toHaveLength(5);
  });
});
