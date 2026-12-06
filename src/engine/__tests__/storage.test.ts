import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearActiveSession,
  clearHistory,
  loadActiveSession,
  loadHistory,
  saveActiveSession,
  saveAttemptToHistory,
} from '../storage';
import type { ExamAttemptSummary, ExamSession } from '../../types/exam';

describe('storage engine', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves, loads, and clears an active exam session', () => {
    const session: ExamSession = {
      sessionId: 'sess-1',
      examId: 'A',
      mode: 'exam',
      questionIds: ['A1', 'A2'],
      currentIndex: 1,
      answers: { A1: { kind: 'pbq-matching', assignments: { 'A1-1': 'Vishing' } } },
      flaggedIds: ['A2'],
      struckOptions: { A6: ['C'] },
      checkedIds: [],
      whiteboardNotes: 'SSH = 22',
      startedAt: 1000,
      remainingSeconds: 5300,
      lastTickAt: 2000,
      status: 'in_progress',
      practiceFilter: { domain: 'all' },
    };

    saveActiveSession(session);
    const loaded = loadActiveSession();
    expect(loaded).toEqual(session);

    clearActiveSession();
    expect(loadActiveSession()).toBeNull();
  });

  it('handles corrupted localStorage safely without throwing', () => {
    localStorage.setItem('comptia_sy0701_active_session_v1', '{bad json');
    expect(loadActiveSession()).toBeNull();
  });

  it('appends and loads exam history newest first', () => {
    const attempt1: ExamAttemptSummary = {
      attemptId: 'att-1',
      examId: 'A',
      mode: 'exam',
      completedAt: 100,
      durationUsedSeconds: 3000,
      strictCorrect: 70,
      totalQuestions: 90,
      percentage: 78,
      scaledScore: 722,
      domainBreakdown: [],
    };
    const attempt2: ExamAttemptSummary = {
      ...attempt1,
      attemptId: 'att-2',
      examId: 'B',
      completedAt: 200,
      strictCorrect: 82,
      percentage: 91,
      scaledScore: 828,
    };
    saveAttemptToHistory(attempt1);
    saveAttemptToHistory(attempt2);

    const hist = loadHistory();
    expect(hist.map((h) => h.attemptId)).toEqual(['att-2', 'att-1']);

    clearHistory();
    expect(loadHistory()).toEqual([]);
  });
});
