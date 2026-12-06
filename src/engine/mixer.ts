import { EXAMS } from '../data/exams';
import { DOMAIN_LIST } from './domains';
import type { BaseExamId, DomainNumber, MixedExamConfig, Question } from '../types/exam';

export function shuffleArray<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function computeExamDurationSeconds(questionCount: number): number {
  const safeCount = Math.max(1, Math.min(questionCount, 270));
  return safeCount * 60;
}

function selectDomainBalancedMcqs(
  mcqs: Question[],
  targetCount: number,
  rng: () => number
): Question[] {
  if (targetCount >= mcqs.length) {
    return shuffleArray(mcqs, rng);
  }

  const byDomain = new Map<DomainNumber, Question[]>();
  for (const d of DOMAIN_LIST) {
    byDomain.set(d.domain, []);
  }
  for (const q of mcqs) {
    byDomain.get(q.domain)?.push(q);
  }

  const selected: Question[] = [];
  const selectedIds = new Set<string>();

  // Draw proportional to official SY0-701 domain weights
  for (const d of DOMAIN_LIST) {
    const pool = shuffleArray(byDomain.get(d.domain) ?? [], rng);
    const desired = Math.floor((targetCount * d.weightPercent) / 100);
    const take = Math.min(desired, pool.length);
    for (let i = 0; i < take; i += 1) {
      selected.push(pool[i]);
      selectedIds.add(pool[i].id);
    }
  }

  // Top up any rounding shortfall from remaining shuffled MCQs
  if (selected.length < targetCount) {
    const remaining = shuffleArray(
      mcqs.filter((q) => !selectedIds.has(q.id)),
      rng
    );
    const needed = targetCount - selected.length;
    selected.push(...remaining.slice(0, needed));
  }

  return shuffleArray(selected, rng);
}

export function generateMixedExamQuestions(
  config: MixedExamConfig,
  rng: () => number = Math.random
): Question[] {
  const sources: BaseExamId[] =
    config.sourceExams.length > 0 ? config.sourceExams : ['A', 'B', 'C'];
  const pool = sources.flatMap((id) => EXAMS[id].questions);

  if (config.domainFilter === 'pbq') {
    const pbqs = shuffleArray(
      pool.filter((q) => q.kind !== 'mcq'),
      rng
    );
    return config.questionCount === 'all' ? pbqs : pbqs.slice(0, config.questionCount);
  }

  const filteredPool =
    config.domainFilter === 'all'
      ? pool
      : pool.filter((q) => q.domain === config.domainFilter);

  const pbqs = config.includePbqs
    ? shuffleArray(
        filteredPool.filter((q) => q.kind !== 'mcq'),
        rng
      )
    : [];
  const mcqs = shuffleArray(
    filteredPool.filter((q) => q.kind === 'mcq'),
    rng
  );

  if (config.questionCount === 'all') {
    return [...pbqs, ...mcqs];
  }

  if (config.domainFilter !== 'all') {
    const combined = [...pbqs, ...mcqs];
    return combined.slice(0, config.questionCount);
  }

  const desiredPbqs = !config.includePbqs
    ? 0
    : config.questionCount === 90
      ? 5
      : config.questionCount === 45
        ? 3
        : 2;

  const pbqCount = Math.min(pbqs.length, desiredPbqs);
  const selectedPbqs = pbqs.slice(0, pbqCount);
  const mcqCount = Math.min(mcqs.length, config.questionCount - pbqCount);
  const selectedMcqs = selectDomainBalancedMcqs(mcqs, mcqCount, rng);

  return [...selectedPbqs, ...selectedMcqs];
}
