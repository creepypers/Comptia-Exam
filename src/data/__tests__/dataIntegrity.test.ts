import { describe, expect, it } from 'vitest';
import { EXAM_LIST, EXAMS } from '../exams';

describe('Extracted SY0-701 Exam Data Integrity', () => {
  it('contains exactly 3 exams with 90 questions each (270 total)', () => {
    expect(EXAM_LIST).toHaveLength(3);
    const total = EXAM_LIST.reduce((sum, exam) => sum + exam.questions.length, 0);
    expect(total).toBe(270);
    for (const exam of EXAM_LIST) {
      expect(exam.totalQuestions).toBe(90);
      expect(exam.questions).toHaveLength(90);
      expect(exam.durationMinutes).toBe(90);
    }
  });

  it('has 5 PBQs (numbers 1-5) and 85 MCQs (numbers 6-90) per exam', () => {
    for (const exam of EXAM_LIST) {
      const pbqs = exam.questions.filter((q) => q.kind !== 'mcq');
      const mcqs = exam.questions.filter((q) => q.kind === 'mcq');
      expect(pbqs).toHaveLength(5);
      expect(mcqs).toHaveLength(85);
      exam.questions.forEach((q, idx) => {
        expect(q.number).toBe(idx + 1);
        expect(q.id).toBe(`${exam.examId}${idx + 1}`);
        expect([1, 2, 3, 4, 5]).toContain(q.domain);
        expect(q.objective.length).toBeGreaterThan(5);
        expect(q.videoUrl).toMatch(/^https:\/\/professormesser\.link\//);
      });
    }
  });

  it('has valid options, answers, and explanations for every MCQ', () => {
    for (const exam of EXAM_LIST) {
      for (const q of exam.questions) {
        if (q.kind !== 'mcq') continue;
        expect(q.options.length).toBeGreaterThanOrEqual(4);
        const letters = new Set(q.options.map((o) => o.letter));
        expect(q.correctAnswers.length).toBe(q.selectCount);
        for (const ans of q.correctAnswers) {
          expect(letters.has(ans)).toBe(true);
        }
        expect(q.correctExplanation.trim().length).toBeGreaterThan(10);
      }
    }
  });

  it('handles multi-select questions A14 (3 of 7) and C54 exhibit properly', () => {
    const a14 = EXAMS.A.questions.find((q) => q.id === 'A14');
    expect(a14?.kind).toBe('mcq');
    if (a14?.kind === 'mcq') {
      expect(a14.selectCount).toBe(3);
      expect(a14.options).toHaveLength(7);
      expect(a14.correctAnswers).toEqual(['A', 'E', 'G']);
    }

    const c54 = EXAMS.C.questions.find((q) => q.id === 'C54');
    expect(c54?.kind).toBe('mcq');
    if (c54?.kind === 'mcq') {
      expect(c54.exhibit).toContain('MAIN_IPS:');
      expect(c54.selectCount).toBe(2);
      expect(c54.correctAnswers).toEqual(['D', 'E']);
    }
  });
});
