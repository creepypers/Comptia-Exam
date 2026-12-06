import { useCallback, useEffect, useMemo, useState } from 'react';
import { BriefingScreen } from './components/exam/BriefingScreen';
import { CalculatorModal } from './components/exam/CalculatorModal';
import { CommentModal } from './components/exam/CommentModal';
import { ItemReviewScreen } from './components/exam/ItemReviewScreen';
import { ScoreReportScreen } from './components/exam/ScoreReportScreen';
import { WhiteboardModal } from './components/exam/WhiteboardModal';
import { LauncherScreen } from './components/launcher/LauncherScreen';
import { PearsonFooter } from './components/layout/PearsonFooter';
import { PearsonHeader } from './components/layout/PearsonHeader';
import { PearsonToolbar } from './components/layout/PearsonToolbar';
import { QuestionRenderer } from './components/questions/QuestionRenderer';
import {
  ALL_QUESTIONS_BY_ID,
  EXAMS,
  filterQuestions,
  getExamLabel,
} from './data/exams';
import { mergeHighlightRange, removeHighlightRange } from './engine/highlights';
import { computeExamDurationSeconds, generateMixedExamQuestions } from './engine/mixer';
import { gradeExam, isQuestionAnswered } from './engine/scoring';
import {
  clearActiveSession,
  clearHistory,
  loadActiveSession,
  loadHistory,
  saveActiveSession,
  saveAttemptToHistory,
} from './engine/storage';
import { computeRemainingSeconds, EXAM_DURATION_SECONDS } from './engine/timer';
import type {
  BaseExamId,
  ExamAttemptSummary,
  ExamMode,
  ExamSession,
  MixedExamConfig,
  PracticeFilter,
  Question,
  TextRange,
  UserAnswer,
} from './types/exam';

function createNewSession(
  examId: BaseExamId,
  mode: ExamMode,
  practiceFilter: PracticeFilter
): ExamSession {
  const exam = EXAMS[examId];
  const questions = mode === 'practice' ? filterQuestions(exam, practiceFilter) : exam.questions;
  const now = Date.now();
  return {
    sessionId: `sess-${now}-${Math.random().toString(36).slice(2, 8)}`,
    examId,
    examLabel: getExamLabel(examId),
    mode,
    questionIds: questions.map((q) => q.id),
    currentIndex: 0,
    answers: {},
    flaggedIds: [],
    struckOptions: {},
    checkedIds: [],
    comments: {},
    highlights: {},
    whiteboardNotes: '',
    startedAt: now,
    remainingSeconds: EXAM_DURATION_SECONDS,
    totalDurationSeconds: EXAM_DURATION_SECONDS,
    lastTickAt: now,
    status: mode === 'exam' ? 'briefing' : 'in_progress',
    practiceFilter,
  };
}

function createMixedSession(mode: ExamMode, mixConfig: MixedExamConfig): ExamSession {
  const questions = generateMixedExamQuestions(mixConfig);
  const durationSeconds = computeExamDurationSeconds(questions.length);
  const now = Date.now();
  return {
    sessionId: `sess-${now}-${Math.random().toString(36).slice(2, 8)}`,
    examId: 'MIX',
    examLabel: getExamLabel('MIX', mixConfig),
    mode,
    questionIds: questions.map((q) => q.id),
    currentIndex: 0,
    answers: {},
    flaggedIds: [],
    struckOptions: {},
    checkedIds: [],
    comments: {},
    highlights: {},
    whiteboardNotes: '',
    startedAt: now,
    remainingSeconds: durationSeconds,
    totalDurationSeconds: durationSeconds,
    lastTickAt: now,
    status: mode === 'exam' ? 'briefing' : 'in_progress',
    practiceFilter: { domain: mixConfig.domainFilter },
    mixConfig,
  };
}

export function App() {
  const [activeSession, setActiveSession] = useState<ExamSession | null>(() => {
    const saved = loadActiveSession();
    if (!saved) return null;
    if (saved.status === 'in_progress' && saved.mode === 'exam') {
      const adjusted = computeRemainingSeconds(
        saved.remainingSeconds,
        saved.lastTickAt,
        Date.now()
      );
      return { ...saved, remainingSeconds: adjusted, lastTickAt: Date.now() };
    }
    return saved;
  });

  const [inView, setInView] = useState<boolean>(false);
  const [history, setHistory] = useState<ExamAttemptSummary[]>(() => loadHistory());
  const [hideTimer, setHideTimer] = useState(false);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [highlightMode, setHighlightMode] = useState(false);
  const [strikethroughMode, setStrikethroughMode] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);

  const sessionQuestions: Question[] = useMemo(() => {
    if (!activeSession) return [];
    return activeSession.questionIds
      .map((id) => ALL_QUESTIONS_BY_ID.get(id))
      .filter((q): q is Question => Boolean(q));
  }, [activeSession]);

  // Persist active session automatically
  useEffect(() => {
    if (!activeSession) {
      return;
    }
    if (activeSession.status === 'completed') {
      clearActiveSession();
    } else {
      saveActiveSession(activeSession);
    }
  }, [activeSession]);

  const finishExam = useCallback((sessionToGrade: ExamSession) => {
    const questions = sessionToGrade.questionIds
      .map((id) => ALL_QUESTIONS_BY_ID.get(id))
      .filter((q): q is Question => Boolean(q));

    const totalLimit = sessionToGrade.totalDurationSeconds ?? EXAM_DURATION_SECONDS;
    const report = gradeExam(questions, sessionToGrade.answers);
    const durationUsedSeconds =
      sessionToGrade.mode === 'exam'
        ? Math.max(0, totalLimit - sessionToGrade.remainingSeconds)
        : Math.max(0, Math.floor((Date.now() - sessionToGrade.startedAt) / 1000));

    const attempt: ExamAttemptSummary = {
      attemptId: `att-${Date.now()}`,
      examId: sessionToGrade.examId,
      examLabel:
        sessionToGrade.examLabel ??
        getExamLabel(sessionToGrade.examId, sessionToGrade.mixConfig),
      mode: sessionToGrade.mode,
      completedAt: Date.now(),
      durationUsedSeconds,
      strictCorrect: report.strictCorrect,
      totalQuestions: report.totalQuestions,
      percentage: report.percentage,
      scaledScore: report.scaledScore,
      domainBreakdown: report.domainBreakdown,
    };

    saveAttemptToHistory(attempt);
    setHistory(loadHistory());
    setWhiteboardOpen(false);
    setCalculatorOpen(false);
    setCommentOpen(false);
    setConfirmEndOpen(false);
    setActiveSession({ ...sessionToGrade, status: 'completed' });
  }, []);

  // Countdown timer tick in Exam Mode
  useEffect(() => {
    if (
      !inView ||
      !activeSession ||
      activeSession.mode !== 'exam' ||
      (activeSession.status !== 'in_progress' && activeSession.status !== 'review')
    ) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveSession((prev) => {
        if (!prev || prev.mode !== 'exam') return prev;
        if (prev.status !== 'in_progress' && prev.status !== 'review') return prev;
        const nextRemaining = Math.max(0, prev.remainingSeconds - 1);
        return {
          ...prev,
          remainingSeconds: nextRemaining,
          lastTickAt: Date.now(),
        };
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [inView, activeSession?.sessionId, activeSession?.mode, activeSession?.status]);

  // Auto-submit when timer hits 00:00
  useEffect(() => {
    if (
      inView &&
      activeSession &&
      activeSession.mode === 'exam' &&
      (activeSession.status === 'in_progress' || activeSession.status === 'review') &&
      activeSession.remainingSeconds <= 0
    ) {
      finishExam(activeSession);
    }
  }, [inView, activeSession, finishExam]);

  const toggleFlagCurrent = useCallback(() => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const qid = prev.questionIds[prev.currentIndex];
      if (!qid) return prev;
      const exists = prev.flaggedIds.includes(qid);
      return {
        ...prev,
        flaggedIds: exists
          ? prev.flaggedIds.filter((id) => id !== qid)
          : [...prev.flaggedIds, qid],
      };
    });
  }, []);

  // Keyboard shortcuts (Alt+N, Alt+P, Alt+F, Escape)
  useEffect(() => {
    if (!inView || !activeSession) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setWhiteboardOpen(false);
        setCalculatorOpen(false);
        setCommentOpen(false);
        setConfirmEndOpen(false);
        return;
      }
      if (activeSession?.status !== 'in_progress') return;
      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setActiveSession((prev) =>
          prev && prev.currentIndex < prev.questionIds.length - 1
            ? { ...prev, currentIndex: prev.currentIndex + 1 }
            : prev
        );
      } else if (e.altKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setActiveSession((prev) =>
          prev && prev.currentIndex > 0 ? { ...prev, currentIndex: prev.currentIndex - 1 } : prev
        );
      } else if (e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFlagCurrent();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inView, activeSession?.status, toggleFlagCurrent]);

  // 1. Launcher
  if (!inView || !activeSession) {
    return (
      <LauncherScreen
        activeSession={activeSession && activeSession.status !== 'completed' ? activeSession : null}
        history={history}
        onStartExam={(examId, mode, filter) => {
          const next = createNewSession(examId, mode, filter);
          setActiveSession(next);
          setInView(true);
        }}
        onStartMixedExam={(mode, mixConfig) => {
          const next = createMixedSession(mode, mixConfig);
          setActiveSession(next);
          setInView(true);
        }}
        onResumeSession={() => {
          if (activeSession) setInView(true);
        }}
        onDiscardSession={() => {
          clearActiveSession();
          setActiveSession(null);
        }}
        onClearHistory={() => {
          clearHistory();
          setHistory([]);
        }}
      />
    );
  }

  const displayLabel =
    activeSession.examLabel ?? getExamLabel(activeSession.examId, activeSession.mixConfig);
  const totalLimitSeconds = activeSession.totalDurationSeconds ?? EXAM_DURATION_SECONDS;

  // 2. Briefing Screen
  if (activeSession.status === 'briefing') {
    const pbqCount = sessionQuestions.filter((q) => q.kind !== 'mcq').length;
    const mcqCount = sessionQuestions.length - pbqCount;
    return (
      <BriefingScreen
        examId={activeSession.examId}
        examLabel={displayLabel}
        totalQuestions={sessionQuestions.length}
        pbqCount={pbqCount}
        mcqCount={mcqCount}
        durationMinutes={Math.round(totalLimitSeconds / 60)}
        onBeginExam={() =>
          setActiveSession((prev) =>
            prev
              ? {
                  ...prev,
                  status: 'in_progress',
                  startedAt: Date.now(),
                  lastTickAt: Date.now(),
                }
              : prev
          )
        }
        onCancel={() => {
          clearActiveSession();
          setActiveSession(null);
          setInView(false);
        }}
      />
    );
  }

  // 3. Completed Score Report
  if (activeSession.status === 'completed') {
    const report = gradeExam(sessionQuestions, activeSession.answers);
    const durationUsedSeconds =
      activeSession.mode === 'exam'
        ? Math.max(0, totalLimitSeconds - activeSession.remainingSeconds)
        : Math.max(0, Math.floor((Date.now() - activeSession.startedAt) / 1000));

    return (
      <ScoreReportScreen
        examId={activeSession.examId}
        examLabel={displayLabel}
        mode={activeSession.mode}
        questions={sessionQuestions}
        answers={activeSession.answers}
        flaggedIds={activeSession.flaggedIds}
        comments={activeSession.comments}
        durationUsedSeconds={durationUsedSeconds}
        totalDurationSeconds={totalLimitSeconds}
        report={report}
        onRetake={() => {
          if (activeSession.examId === 'MIX') {
            const mixCfg: MixedExamConfig = activeSession.mixConfig ?? {
              sourceExams: ['A', 'B', 'C'],
              questionCount: 90,
              includePbqs: true,
              domainFilter: activeSession.practiceFilter.domain,
            };
            setActiveSession(createMixedSession(activeSession.mode, mixCfg));
          } else {
            setActiveSession(
              createNewSession(
                activeSession.examId,
                activeSession.mode,
                activeSession.practiceFilter
              )
            );
          }
        }}
        onBackHome={() => {
          setActiveSession(null);
          setInView(false);
        }}
      />
    );
  }

  // 4. Item Review Screen
  if (activeSession.status === 'review') {
    return (
      <ItemReviewScreen
        examId={activeSession.examId}
        examLabel={displayLabel}
        mode={activeSession.mode}
        questions={sessionQuestions}
        answers={activeSession.answers}
        flaggedIds={activeSession.flaggedIds}
        remainingSeconds={activeSession.remainingSeconds}
        onJumpToQuestion={(idx) =>
          setActiveSession((prev) =>
            prev ? { ...prev, currentIndex: idx, status: 'in_progress' } : prev
          )
        }
        onBackToExam={() =>
          setActiveSession((prev) => (prev ? { ...prev, status: 'in_progress' } : prev))
        }
        onSubmitExam={() => finishExam(activeSession)}
      />
    );
  }

  // 5. Active Exam / Practice Screen (Pearson VUE Shell)
  const currentQuestion = sessionQuestions[activeSession.currentIndex];
  if (!currentQuestion) {
    return null;
  }

  const answeredCount = sessionQuestions.filter(
    (q) => isQuestionAnswered(q, activeSession.answers[q.id]) === 'answered'
  ).length;
  const incompleteCount = sessionQuestions.length - answeredCount;
  const isFlagged = activeSession.flaggedIds.includes(currentQuestion.id);
  const currentHighlights = activeSession.highlights?.[currentQuestion.id] ?? [];
  const currentComment = activeSession.comments?.[currentQuestion.id] ?? '';

  return (
    <div className="h-dvh flex flex-col bg-white overflow-hidden">
      <PearsonHeader
        examId={activeSession.examId}
        examLabel={displayLabel}
        mode={activeSession.mode}
        currentNumber={activeSession.currentIndex + 1}
        totalQuestions={sessionQuestions.length}
        remainingSeconds={activeSession.remainingSeconds}
        hideTimer={hideTimer}
        onToggleHideTimer={() => setHideTimer((v) => !v)}
      />

      <PearsonToolbar
        mode={activeSession.mode}
        domain={currentQuestion.domain}
        isFlagged={isFlagged}
        isMcq={currentQuestion.kind === 'mcq'}
        highlightMode={highlightMode}
        hasHighlights={currentHighlights.length > 0}
        strikethroughMode={strikethroughMode}
        hasComment={Boolean(currentComment)}
        answeredCount={answeredCount}
        flaggedCount={activeSession.flaggedIds.length}
        totalQuestions={sessionQuestions.length}
        whiteboardOpen={whiteboardOpen}
        calculatorOpen={calculatorOpen}
        onToggleFlag={toggleFlagCurrent}
        onToggleHighlightMode={() => {
          setHighlightMode((v) => !v);
          setStrikethroughMode(false);
        }}
        onClearHighlights={() => {
          setActiveSession((prev) => {
            if (!prev) return prev;
            const nextHighlights = { ...(prev.highlights ?? {}) };
            delete nextHighlights[currentQuestion.id];
            return { ...prev, highlights: nextHighlights };
          });
        }}
        onToggleStrikethroughMode={() => {
          setStrikethroughMode((v) => !v);
          setHighlightMode(false);
        }}
        onOpenComment={() => setCommentOpen(true)}
        onToggleWhiteboard={() => setWhiteboardOpen((v) => !v)}
        onToggleCalculator={() => setCalculatorOpen((v) => !v)}
        onOpenReview={() =>
          setActiveSession((prev) => (prev ? { ...prev, status: 'review' } : prev))
        }
        onExitPractice={() => setInView(false)}
      />

      {/* Central Scrollable Question Canvas */}
      <main className="flex-1 overflow-y-auto pv-scrollbar bg-white px-4 sm:px-8 py-5 sm:py-7">
        <QuestionRenderer
          question={currentQuestion}
          mode={activeSession.mode}
          answer={activeSession.answers[currentQuestion.id]}
          struckLetters={activeSession.struckOptions[currentQuestion.id] ?? []}
          highlights={currentHighlights}
          highlightMode={highlightMode}
          strikethroughMode={strikethroughMode}
          isChecked={activeSession.checkedIds.includes(currentQuestion.id)}
          onChangeAnswer={(ans: UserAnswer) => {
            setActiveSession((prev) =>
              prev
                ? {
                    ...prev,
                    answers: { ...prev.answers, [currentQuestion.id]: ans },
                  }
                : prev
            );
          }}
          onToggleStrike={(letter) => {
            setActiveSession((prev) => {
              if (!prev) return prev;
              const existing = prev.struckOptions[currentQuestion.id] ?? [];
              const next = existing.includes(letter)
                ? existing.filter((l) => l !== letter)
                : [...existing, letter];
              return {
                ...prev,
                struckOptions: { ...prev.struckOptions, [currentQuestion.id]: next },
              };
            });
          }}
          onAddHighlight={(range: TextRange) => {
            setActiveSession((prev) => {
              if (!prev) return prev;
              const prevList = prev.highlights?.[currentQuestion.id] ?? [];
              const merged = mergeHighlightRange(prevList, range);
              return {
                ...prev,
                highlights: { ...(prev.highlights ?? {}), [currentQuestion.id]: merged },
              };
            });
          }}
          onRemoveHighlight={(rangeIndex: number) => {
            setActiveSession((prev) => {
              if (!prev) return prev;
              const prevList = prev.highlights?.[currentQuestion.id] ?? [];
              const nextList = removeHighlightRange(prevList, rangeIndex);
              return {
                ...prev,
                highlights: { ...(prev.highlights ?? {}), [currentQuestion.id]: nextList },
              };
            });
          }}
          onCheckAnswer={() => {
            setActiveSession((prev) => {
              if (!prev || prev.checkedIds.includes(currentQuestion.id)) return prev;
              return { ...prev, checkedIds: [...prev.checkedIds, currentQuestion.id] };
            });
          }}
        />
      </main>

      <PearsonFooter
        canGoPrevious={activeSession.currentIndex > 0}
        isLastQuestion={activeSession.currentIndex >= sessionQuestions.length - 1}
        onPrevious={() =>
          setActiveSession((prev) =>
            prev && prev.currentIndex > 0 ? { ...prev, currentIndex: prev.currentIndex - 1 } : prev
          )
        }
        onNext={() =>
          setActiveSession((prev) =>
            prev && prev.currentIndex < sessionQuestions.length - 1
              ? { ...prev, currentIndex: prev.currentIndex + 1 }
              : prev
          )
        }
        onOpenReview={() =>
          setActiveSession((prev) => (prev ? { ...prev, status: 'review' } : prev))
        }
        onRequestEndExam={() => setConfirmEndOpen(true)}
      />

      {whiteboardOpen && (
        <WhiteboardModal
          notes={activeSession.whiteboardNotes}
          onChangeNotes={(whiteboardNotes) =>
            setActiveSession((prev) => (prev ? { ...prev, whiteboardNotes } : prev))
          }
          onClose={() => setWhiteboardOpen(false)}
        />
      )}

      {calculatorOpen && <CalculatorModal onClose={() => setCalculatorOpen(false)} />}

      {commentOpen && (
        <CommentModal
          questionLabel={`Question ${activeSession.currentIndex + 1} (${currentQuestion.id})`}
          initialComment={currentComment}
          onSave={(comment) => {
            setActiveSession((prev) => {
              if (!prev) return prev;
              const nextComments = { ...(prev.comments ?? {}) };
              if (comment) {
                nextComments[currentQuestion.id] = comment;
              } else {
                delete nextComments[currentQuestion.id];
              }
              return { ...prev, comments: nextComments };
            });
          }}
          onClose={() => setCommentOpen(false)}
        />
      )}

      {confirmEndOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setConfirmEndOpen(false)}
        >
          <div
            className="bg-white rounded-[2px] border border-[#005A9C] max-w-md w-full shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#005A9C] text-white px-4 py-2.5 font-bold text-sm">
              Confirm End Exam
            </div>
            <div className="p-5 text-sm text-[#1A1F24] space-y-2">
              <p>Are you sure you want to end and score this exam now?</p>
              <div className="rounded-[2px] bg-[#F8FAFC] border border-[#C5D1DC] p-3 text-xs space-y-1">
                <div>
                  <strong>Answered:</strong> {answeredCount} / {sessionQuestions.length}
                </div>
                <div>
                  <strong>Unanswered / Incomplete:</strong> {incompleteCount}
                </div>
                <div>
                  <strong>Flagged for Review:</strong> {activeSession.flaggedIds.length}
                </div>
              </div>
            </div>
            <div className="bg-[#D8E5F0] border-t border-[#9CB8D0] px-4 py-3 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmEndOpen(false)}
                className="px-3.5 py-1.5 rounded-[2px] text-xs font-semibold border border-[#94A3B8] bg-white hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => finishExam(activeSession)}
                className="px-4 py-1.5 rounded-[2px] text-xs font-bold bg-[#B91C1C] hover:bg-[#991B1B] text-white"
              >
                Yes, End &amp; Score Exam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
