import { DOMAIN_LIST } from './domains';
import type {
  AnswerCompletion,
  DomainBreakdown,
  DomainNumber,
  ExamGradeReport,
  FirewallRuleEntry,
  Question,
  QuestionGradeResult,
  UserAnswer,
} from '../types/exam';

function setsEqual(a: Iterable<string>, b: Iterable<string>): boolean {
  const sa = new Set(a);
  const sb = new Set(b);
  if (sa.size !== sb.size) return false;
  for (const item of sa) {
    if (!sb.has(item)) return false;
  }
  return true;
}

function isRuleFilled(rule: FirewallRuleEntry): boolean {
  return Boolean(
    rule.sourceIp.trim() &&
      rule.destIp.trim() &&
      rule.protocol.trim() &&
      rule.port.trim() &&
      rule.action.trim()
  );
}

function ruleKey(rule: FirewallRuleEntry): string {
  return [
    rule.sourceIp.trim(),
    rule.destIp.trim(),
    rule.protocol.trim().toUpperCase(),
    rule.port.trim(),
    rule.action.trim().toLowerCase(),
  ].join('|');
}

export function isQuestionAnswered(
  question: Question,
  answer: UserAnswer | undefined
): AnswerCompletion {
  if (!answer || answer.kind !== question.kind) {
    return 'unanswered';
  }

  switch (question.kind) {
    case 'mcq': {
      const selected = (answer as Extract<UserAnswer, { kind: 'mcq' }>).selected;
      if (selected.length === 0) return 'unanswered';
      return selected.length >= question.selectCount ? 'answered' : 'incomplete';
    }
    case 'pbq-matching': {
      const assignments = (answer as Extract<UserAnswer, { kind: 'pbq-matching' }>).assignments;
      const filled = question.rows.filter((r) => Boolean(assignments[r.id])).length;
      if (filled === 0) return 'unanswered';
      return filled === question.rows.length ? 'answered' : 'incomplete';
    }
    case 'pbq-bucket': {
      const buckets = (answer as Extract<UserAnswer, { kind: 'pbq-bucket' }>).buckets;
      const totalPlaced = question.buckets.reduce(
        (sum, b) => sum + (buckets[b.id]?.length ?? 0),
        0
      );
      if (totalPlaced === 0) return 'unanswered';
      if (question.allItemsUsed) {
        return totalPlaced === question.items.length ? 'answered' : 'incomplete';
      }
      const allNonEmpty = question.buckets.every((b) => (buckets[b.id]?.length ?? 0) > 0);
      return allNonEmpty ? 'answered' : 'incomplete';
    }
    case 'pbq-ordering': {
      const order = (answer as Extract<UserAnswer, { kind: 'pbq-ordering' }>).order;
      return order.length === question.correctOrder.length ? 'answered' : 'incomplete';
    }
    case 'pbq-firewall-config': {
      const rules = (answer as Extract<UserAnswer, { kind: 'pbq-firewall-config' }>).rules;
      const filledRows = rules.filter(isRuleFilled).length;
      const anyStarted = rules.some(
        (r) => r.sourceIp || r.destIp || r.protocol || r.port || r.action
      );
      if (!anyStarted) return 'unanswered';
      return filledRows === question.correctRules.length ? 'answered' : 'incomplete';
    }
    case 'pbq-firewall-flow': {
      const decisions = (answer as Extract<UserAnswer, { kind: 'pbq-firewall-flow' }>).decisions;
      const filled = question.flows.filter((f) => Boolean(decisions[f.id])).length;
      if (filled === 0) return 'unanswered';
      return filled === question.flows.length ? 'answered' : 'incomplete';
    }
  }
}

export function gradeQuestion(
  question: Question,
  answer: UserAnswer | undefined
): QuestionGradeResult {
  if (!answer || answer.kind !== question.kind) {
    const maxPoints =
      question.kind === 'mcq'
        ? 1
        : question.kind === 'pbq-matching'
          ? question.rows.length
          : question.kind === 'pbq-bucket'
            ? question.buckets.length
            : question.kind === 'pbq-ordering'
              ? question.correctOrder.length
              : question.kind === 'pbq-firewall-config'
                ? question.correctRules.length
                : question.flows.length;
    return {
      questionId: question.id,
      isCorrect: false,
      earnedPoints: 0,
      maxPoints,
    };
  }

  switch (question.kind) {
    case 'mcq': {
      const selected = (answer as Extract<UserAnswer, { kind: 'mcq' }>).selected;
      const ok = setsEqual(selected, question.correctAnswers);
      return {
        questionId: question.id,
        isCorrect: ok,
        earnedPoints: ok ? 1 : 0,
        maxPoints: 1,
      };
    }

    case 'pbq-matching': {
      const assignments = (answer as Extract<UserAnswer, { kind: 'pbq-matching' }>).assignments;
      const subResults: Record<string, boolean> = {};
      let earned = 0;
      for (const row of question.rows) {
        const match = assignments[row.id] === row.correctOption;
        subResults[row.id] = match;
        if (match) earned += 1;
      }
      return {
        questionId: question.id,
        isCorrect: earned === question.rows.length,
        earnedPoints: earned,
        maxPoints: question.rows.length,
        subResults,
      };
    }

    case 'pbq-bucket': {
      const buckets = (answer as Extract<UserAnswer, { kind: 'pbq-bucket' }>).buckets;
      const subResults: Record<string, boolean> = {};
      let earned = 0;
      for (const target of question.buckets) {
        const placed = buckets[target.id] ?? [];
        const ok = setsEqual(placed, target.correctItems);
        subResults[target.id] = ok;
        if (ok) earned += 1;
      }
      return {
        questionId: question.id,
        isCorrect: earned === question.buckets.length,
        earnedPoints: earned,
        maxPoints: question.buckets.length,
        subResults,
      };
    }

    case 'pbq-ordering': {
      const order = (answer as Extract<UserAnswer, { kind: 'pbq-ordering' }>).order;
      const subResults: Record<string, boolean> = {};
      let earned = 0;
      question.correctOrder.forEach((step, idx) => {
        const ok = order[idx] === step;
        subResults[step] = ok;
        if (ok) earned += 1;
      });
      return {
        questionId: question.id,
        isCorrect: earned === question.correctOrder.length,
        earnedPoints: earned,
        maxPoints: question.correctOrder.length,
        subResults,
      };
    }

    case 'pbq-firewall-config': {
      const rules = (answer as Extract<UserAnswer, { kind: 'pbq-firewall-config' }>).rules;
      const expectedKeys = question.correctRules.map(ruleKey);
      const remainingExpected = [...expectedKeys];
      const subResults: Record<string, boolean> = {};
      let earned = 0;

      rules.forEach((rule, idx) => {
        const key = ruleKey(rule);
        const foundIdx = remainingExpected.indexOf(key);
        const ok = isRuleFilled(rule) && foundIdx !== -1;
        if (ok) {
          remainingExpected.splice(foundIdx, 1);
          earned += 1;
        }
        subResults[`row-${idx}`] = ok;
      });

      return {
        questionId: question.id,
        isCorrect: earned === question.correctRules.length && rules.length === question.correctRules.length,
        earnedPoints: earned,
        maxPoints: question.correctRules.length,
        subResults,
      };
    }

    case 'pbq-firewall-flow': {
      const decisions = (answer as Extract<UserAnswer, { kind: 'pbq-firewall-flow' }>).decisions;
      const subResults: Record<string, boolean> = {};
      let earned = 0;
      for (const flow of question.flows) {
        const ok = decisions[flow.id] === flow.correctAction;
        subResults[flow.id] = ok;
        if (ok) earned += 1;
      }
      return {
        questionId: question.id,
        isCorrect: earned === question.flows.length,
        earnedPoints: earned,
        maxPoints: question.flows.length,
        subResults,
      };
    }
  }
}

export function getReadinessTier(percentage: number): ExamGradeReport['readinessTier'] {
  if (percentage > 90) return 'ready';
  if (percentage >= 80) return 'strong';
  if (percentage >= 70) return 'close';
  return 'needs-study';
}

export function gradeExam(
  questions: Question[],
  answers: Record<string, UserAnswer>
): ExamGradeReport {
  const questionResults: Record<string, QuestionGradeResult> = {};
  const domainCounts: Record<DomainNumber, { correct: number; total: number }> = {
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 },
    5: { correct: 0, total: 0 },
  };

  let strictCorrect = 0;
  let partialEarned = 0;
  let partialMax = 0;

  for (const q of questions) {
    const result = gradeQuestion(q, answers[q.id]);
    questionResults[q.id] = result;
    if (result.isCorrect) strictCorrect += 1;
    partialEarned += result.earnedPoints;
    partialMax += result.maxPoints;

    domainCounts[q.domain].total += 1;
    if (result.isCorrect) {
      domainCounts[q.domain].correct += 1;
    }
  }

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((strictCorrect / totalQuestions) * 100) : 0;
  const exactRatio = totalQuestions > 0 ? strictCorrect / totalQuestions : 0;
  const scaledScore = Math.min(900, Math.max(100, Math.round(100 + exactRatio * 800)));

  const domainBreakdown: DomainBreakdown[] = DOMAIN_LIST.map((info) => {
    const counts = domainCounts[info.domain];
    return {
      domain: info.domain,
      title: `${info.code} ${info.title}`,
      weightPercent: info.weightPercent,
      correct: counts.correct,
      total: counts.total,
      percentage: counts.total > 0 ? Math.round((counts.correct / counts.total) * 100) : 0,
    };
  });

  return {
    strictCorrect,
    totalQuestions,
    partialEarned,
    partialMax,
    percentage,
    scaledScore,
    readinessTier: getReadinessTier(percentage),
    domainBreakdown,
    questionResults,
  };
}
