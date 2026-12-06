import examAJson from './exam-a.json';
import examBJson from './exam-b.json';
import examCJson from './exam-c.json';
import type {
  BaseExamId,
  ExamData,
  ExamId,
  MixedExamConfig,
  PracticeFilter,
  Question,
} from '../types/exam';

export const EXAMS: Record<BaseExamId, ExamData> = {
  A: examAJson as ExamData,
  B: examBJson as ExamData,
  C: examCJson as ExamData,
};

export const EXAM_LIST: ExamData[] = [EXAMS.A, EXAMS.B, EXAMS.C];

export const ALL_QUESTIONS: Question[] = [
  ...EXAMS.A.questions,
  ...EXAMS.B.questions,
  ...EXAMS.C.questions,
];

export const ALL_QUESTIONS_BY_ID: Map<string, Question> = new Map(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export function getExamLabel(examId: ExamId, mixConfig?: MixedExamConfig): string {
  if (examId === 'MIX') {
    const sources = mixConfig?.sourceExams?.length ? mixConfig.sourceExams : ['A', 'B', 'C'];
    return `Mixed Exam (${sources.join('+')})`;
  }
  return `Practice Exam ${examId}`;
}

export function filterQuestions(exam: ExamData, filter: PracticeFilter): Question[] {
  if (filter.domain === 'all') {
    return exam.questions;
  }
  if (filter.domain === 'pbq') {
    return exam.questions.filter((q) => q.kind !== 'mcq');
  }
  return exam.questions.filter((q) => q.domain === filter.domain);
}
