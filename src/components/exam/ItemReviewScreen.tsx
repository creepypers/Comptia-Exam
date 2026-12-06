import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle, Flag, HelpCircle, Send } from 'lucide-react';
import { isQuestionAnswered } from '../../engine/scoring';
import { formatTimeRemaining } from '../../engine/timer';
import type { ExamId, ExamMode, Question, UserAnswer } from '../../types/exam';

interface ItemReviewScreenProps {
  examId: ExamId;
  examLabel?: string;
  mode: ExamMode;
  questions: Question[];
  answers: Record<string, UserAnswer>;
  flaggedIds: string[];
  remainingSeconds: number;
  onJumpToQuestion: (index: number) => void;
  onBackToExam: () => void;
  onSubmitExam: () => void;
}

type ReviewFilter = 'all' | 'incomplete' | 'flagged';

export function ItemReviewScreen({
  examId,
  examLabel,
  mode,
  questions,
  answers,
  flaggedIds,
  remainingSeconds,
  onJumpToQuestion,
  onBackToExam,
  onSubmitExam,
}: ItemReviewScreenProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const flaggedSet = new Set(flaggedIds);

  const items = questions.map((q, idx) => {
    const status = isQuestionAnswered(q, answers[q.id]);
    const isFlagged = flaggedSet.has(q.id);
    return { question: q, index: idx, status, isFlagged };
  });

  const answeredCount = items.filter((i) => i.status === 'answered').length;
  const incompleteItems = items.filter((i) => i.status !== 'answered');
  const flaggedItems = items.filter((i) => i.isFlagged);

  const visibleItems =
    filter === 'incomplete'
      ? incompleteItems
      : filter === 'flagged'
        ? flaggedItems
        : items;

  return (
    <div className="h-dvh flex flex-col bg-[#F4F6F8]">
      {/* Header */}
      <header className="bg-[#005A9C] text-white border-b border-[#003E6B] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="bg-white text-[#005A9C] font-extrabold text-xs px-2 py-0.5 rounded-sm">
            CompTIA
          </span>
          <span className="font-semibold text-sm sm:text-base">
            Item Review — Security+ (SY0-701) {examLabel ?? `Exam ${examId}`}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs sm:text-sm">
          {mode === 'exam' && (
            <span className="font-mono bg-[#003E6B] border border-[#3B82B6] px-2.5 py-1 rounded">
              Time Remaining: {formatTimeRemaining(remainingSeconds)}
            </span>
          )}
        </div>
      </header>

      {/* Summary & Filters */}
      <div className="bg-[#E8EEF3] border-b border-[#C5D1DC] px-4 sm:px-6 py-3 shrink-0">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="px-2.5 py-1 rounded bg-white border border-[#C5D1DC] font-semibold text-[#15803D]">
              Answered: {answeredCount}/{questions.length}
            </span>
            <span className="px-2.5 py-1 rounded bg-white border border-[#C5D1DC] font-semibold text-[#B91C1C]">
              Incomplete / Unanswered: {incompleteItems.length}
            </span>
            <span className="px-2.5 py-1 rounded bg-white border border-[#C5D1DC] font-semibold text-[#D97706]">
              Flagged: {flaggedItems.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${items.length})` },
                { id: 'incomplete', label: `Incomplete (${incompleteItems.length})` },
                { id: 'flagged', label: `Flagged (${flaggedItems.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors ${
                  filter === tab.id
                    ? 'bg-[#005A9C] border-[#003E6B] text-white'
                    : 'bg-white border-[#C5D1DC] text-[#1A1F24] hover:bg-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Question Grid */}
      <main className="flex-1 overflow-y-auto pv-scrollbar p-4 sm:p-6">
        <div className="max-w-[1280px] mx-auto">
          {visibleItems.length === 0 ? (
            <div className="bg-white rounded-md border border-[#C5D1DC] p-8 text-center text-sm text-[#52606D]">
              No questions match this filter.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2.5">
              {visibleItems.map(({ question, index, status, isFlagged }) => {
                const isPbq = question.kind !== 'mcq';
                const statusBadge =
                  status === 'answered' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                  ) : status === 'incomplete' ? (
                    <HelpCircle className="w-4 h-4 text-[#D97706]" />
                  ) : (
                    <Circle className="w-4 h-4 text-[#94A3B8]" />
                  );

                return (
                  <button
                    key={question.id}
                    type="button"
                    onClick={() => onJumpToQuestion(index)}
                    className={`rounded border p-2.5 text-left transition-colors hover:border-[#005A9C] hover:bg-[#EBF4FC] flex flex-col justify-between gap-1.5 ${
                      status === 'unanswered'
                        ? 'bg-white border-[#C5D1DC]'
                        : status === 'incomplete'
                          ? 'bg-[#FEF3C7]/40 border-[#D97706]'
                          : 'bg-[#F0FDF4] border-[#86EFAC]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs sm:text-sm text-[#003E6B]">
                        Q{index + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        {isFlagged && (
                          <Flag className="w-3.5 h-3.5 fill-[#D97706] text-[#D97706]" />
                        )}
                        {statusBadge}
                      </div>
                    </div>
                    <div className="text-[11px] text-[#52606D] truncate">
                      {isPbq ? 'PBQ' : 'MCQ'} · {question.id}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#005A9C] text-white border-t border-[#003E6B] px-4 sm:px-6 py-2.5 shrink-0">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToExam}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs sm:text-sm font-semibold bg-[#003E6B] hover:bg-[#002D4F] border border-[#3B82B6]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Exam</span>
            </button>

            {incompleteItems.length > 0 && (
              <button
                type="button"
                onClick={() => onJumpToQuestion(incompleteItems[0].index)}
                className="px-3 py-1.5 rounded text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 border border-white/30"
              >
                Review First Incomplete
              </button>
            )}

            {flaggedItems.length > 0 && (
              <button
                type="button"
                onClick={() => onJumpToQuestion(flaggedItems[0].index)}
                className="px-3 py-1.5 rounded text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 border border-white/30"
              >
                Review First Flagged
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onSubmitExam}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded text-xs sm:text-sm font-bold bg-[#15803D] hover:bg-[#166534] text-white border border-[#86EFAC]/50"
          >
            <Send className="w-4 h-4" />
            <span>End Review &amp; Score Exam</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
