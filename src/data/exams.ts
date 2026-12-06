import examAJson from './exam-a.json';
import examBJson from './exam-b.json';
import examCJson from './exam-c.json';
import type { ExamData, ExamId, PracticeFilter, Question } from '../types/exam';

export const EXAMS: Record<ExamId, ExamData> = {
  A: examAJson as ExamData,
  B: examBJson as ExamData,
  C: examCJson as ExamData,
};

export const EXAM_LIST: ExamData[] = [EXAMS.A, EXAMS.B, EXAMS.C];

export function filterQuestions(exam: ExamData, filter: PracticeFilter): Question[] {
  if (filter.domain === 'all') {
    return exam.questions;
  }
  if (filter.domain === 'pbq') {
    return exam.questions.filter((q) => q.kind !== 'mcq');
  }
  return exam.questions.filter((q) => q.domain === filter.domain);
}
