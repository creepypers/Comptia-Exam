import { describe, expect, it } from 'vitest';
import {
  computeExamDurationSeconds,
  generateMixedExamQuestions,
  shuffleArray,
} from '../mixer';

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe('exam mixer engine', () => {
  it('shuffles without mutating the source array', () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const copy = [...src];
    const shuffled = shuffleArray(src, createSeededRng(42));
    expect(src).toEqual(copy);
    expect(shuffled).toHaveLength(src.length);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(src);
    expect(shuffled).not.toEqual(src);
  });

  it('generates a full 90-question domain-balanced mix across A, B, and C with 5 PBQs first', () => {
    const questions = generateMixedExamQuestions(
      {
        sourceExams: ['A', 'B', 'C'],
        questionCount: 90,
        includePbqs: true,
        domainFilter: 'all',
      },
      createSeededRng(101)
    );

    expect(questions).toHaveLength(90);
    const ids = new Set(questions.map((q) => q.id));
    expect(ids.size).toBe(90);

    // First 5 are PBQs, next 85 are MCQs
    expect(questions.slice(0, 5).every((q) => q.kind !== 'mcq')).toBe(true);
    expect(questions.slice(5).every((q) => q.kind === 'mcq')).toBe(true);

    // Contains questions from multiple source exams
    const sources = new Set(questions.map((q) => q.examId));
    expect(sources.size).toBe(3);

    // Domain-balanced MCQs: all 5 SY0-701 domains represented
    const mcqDomains = new Set(questions.slice(5).map((q) => q.domain));
    expect(mcqDomains.size).toBe(5);
  });

  it('generates 45-question and 25-question mixes with proportional PBQs', () => {
    const q45 = generateMixedExamQuestions(
      {
        sourceExams: ['A', 'B', 'C'],
        questionCount: 45,
        includePbqs: true,
        domainFilter: 'all',
      },
      createSeededRng(7)
    );
    expect(q45).toHaveLength(45);
    expect(q45.slice(0, 3).every((q) => q.kind !== 'mcq')).toBe(true);
    expect(q45.slice(3).every((q) => q.kind === 'mcq')).toBe(true);

    const q25 = generateMixedExamQuestions(
      {
        sourceExams: ['A', 'B', 'C'],
        questionCount: 25,
        includePbqs: true,
        domainFilter: 'all',
      },
      createSeededRng(7)
    );
    expect(q25).toHaveLength(25);
    expect(q25.slice(0, 2).every((q) => q.kind !== 'mcq')).toBe(true);
    expect(q25.slice(2).every((q) => q.kind === 'mcq')).toBe(true);
  });

  it('supports all questions from subset of exams, includePbqs=false, and domain filters', () => {
    const allAB = generateMixedExamQuestions(
      {
        sourceExams: ['A', 'B'],
        questionCount: 'all',
        includePbqs: true,
        domainFilter: 'all',
      },
      createSeededRng(12)
    );
    expect(allAB).toHaveLength(180);
    expect(allAB.slice(0, 10).every((q) => q.kind !== 'mcq')).toBe(true);
    expect(allAB.every((q) => q.examId === 'A' || q.examId === 'B')).toBe(true);

    const noPbq = generateMixedExamQuestions(
      {
        sourceExams: ['A', 'B', 'C'],
        questionCount: 45,
        includePbqs: false,
        domainFilter: 'all',
      },
      createSeededRng(12)
    );
    expect(noPbq).toHaveLength(45);
    expect(noPbq.every((q) => q.kind === 'mcq')).toBe(true);

    const domain4Only = generateMixedExamQuestions(
      {
        sourceExams: ['A', 'B', 'C'],
        questionCount: 25,
        includePbqs: true,
        domainFilter: 4,
      },
      createSeededRng(12)
    );
    expect(domain4Only).toHaveLength(25);
    expect(domain4Only.every((q) => q.domain === 4)).toBe(true);

    const pbqsOnly = generateMixedExamQuestions(
      {
        sourceExams: ['A', 'B', 'C'],
        questionCount: 90,
        includePbqs: true,
        domainFilter: 'pbq',
      },
      createSeededRng(12)
    );
    expect(pbqsOnly).toHaveLength(15);
    expect(pbqsOnly.every((q) => q.kind !== 'mcq')).toBe(true);
  });

  it('produces different mixes for different RNG seeds', () => {
    const first = generateMixedExamQuestions(
      { sourceExams: ['A', 'B', 'C'], questionCount: 90, includePbqs: true, domainFilter: 'all' },
      createSeededRng(1)
    ).map((q) => q.id);
    const second = generateMixedExamQuestions(
      { sourceExams: ['A', 'B', 'C'], questionCount: 90, includePbqs: true, domainFilter: 'all' },
      createSeededRng(2)
    ).map((q) => q.id);
    expect(first).not.toEqual(second);
  });

  it('computes proportional exam durations cleanly', () => {
    expect(computeExamDurationSeconds(90)).toBe(5400);
    expect(computeExamDurationSeconds(45)).toBe(2700);
    expect(computeExamDurationSeconds(25)).toBe(1500);
    expect(computeExamDurationSeconds(270)).toBe(16200);
    expect(computeExamDurationSeconds(0)).toBe(60);
  });
});
