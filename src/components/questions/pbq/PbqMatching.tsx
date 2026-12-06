import { useState } from 'react';
import { GripVertical, X } from 'lucide-react';
import { gradeQuestion } from '../../../engine/scoring';
import type { ExamMode, PbqMatchingQuestion, UserAnswer } from '../../../types/exam';
import { PbqExplanationPanel } from './PbqExplanationPanel';
import { PbqHeader } from './PbqHeader';

interface PbqMatchingProps {
  question: PbqMatchingQuestion;
  mode: ExamMode;
  answer: Extract<UserAnswer, { kind: 'pbq-matching' }> | undefined;
  isChecked: boolean;
  onChangeAnswer: (assignments: Record<string, string>) => void;
  onCheckAnswer: () => void;
}

export function PbqMatching({
  question,
  mode,
  answer,
  isChecked,
  onChangeAnswer,
  onCheckAnswer,
}: PbqMatchingProps) {
  const assignments = answer?.assignments ?? {};
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const showFeedback = mode === 'practice' && isChecked;
  const grade = showFeedback ? gradeQuestion(question, answer) : null;

  const usedCounts = new Map<string, number>();
  for (const val of Object.values(assignments)) {
    if (val) usedCounts.set(val, (usedCounts.get(val) ?? 0) + 1);
  }

  function assignOption(rowId: string, option: string) {
    if (showFeedback) return;
    const next = { ...assignments };
    if (!option) {
      delete next[rowId];
      onChangeAnswer(next);
      return;
    }
    if (!question.allowReuse) {
      for (const [k, v] of Object.entries(next)) {
        if (v === option && k !== rowId) {
          delete next[k];
        }
      }
    }
    next[rowId] = option;
    onChangeAnswer(next);
    setSelectedChip(null);
  }

  const filledCount = question.rows.filter((r) => Boolean(assignments[r.id])).length;

  return (
    <div className="max-w-5xl mx-auto">
      <PbqHeader
        subtitle={
          question.allowReuse
            ? 'Drag an option, click a chip then click a target, or use the dropdown. Options may be used more than once.'
            : 'Drag an option, click a chip then click a target, or use the dropdown. Each option may be used at most once.'
        }
        disabled={showFeedback}
        onReset={() => {
          onChangeAnswer({});
          setSelectedChip(null);
        }}
      />

      <p className="text-sm sm:text-base text-[#1A1F24] leading-relaxed mb-4">{question.prompt}</p>

      {/* Option Bank */}
      <div className="mb-5 p-3.5 rounded-md border border-[#C5D1DC] bg-[#F8FAFC]">
        <div className="text-xs font-bold uppercase tracking-wider text-[#52606D] mb-2">
          Available Options {selectedChip ? `— Tap a target row below to place "${selectedChip}"` : ''}
        </div>
        <div className="flex flex-wrap gap-2">
          {question.options.map((opt) => {
            const isUsed = !question.allowReuse && (usedCounts.get(opt) ?? 0) > 0;
            const isActiveChip = selectedChip === opt;
            return (
              <button
                key={opt}
                type="button"
                disabled={showFeedback || isUsed}
                draggable={!showFeedback && !isUsed}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', opt);
                }}
                onClick={() => setSelectedChip(isActiveChip ? null : opt)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs sm:text-sm font-medium transition-colors ${
                  isUsed
                    ? 'bg-[#E2E8F0] border-[#CBD5E1] text-[#94A3B8] line-through cursor-not-allowed'
                    : isActiveChip
                      ? 'bg-[#005A9C] border-[#003E6B] text-white shadow-sm'
                      : 'bg-white border-[#94A3B8] text-[#1A1F24] hover:border-[#005A9C] hover:bg-[#EBF4FC]'
                }`}
              >
                <GripVertical className="w-3.5 h-3.5 opacity-55" />
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Matching Rows */}
      <div className="space-y-3">
        {question.rows.map((row) => {
          const currentVal = assignments[row.id] ?? '';
          const rowCorrect = grade?.subResults?.[row.id];

          let borderClass = 'border-[#C5D1DC] bg-white';
          if (showFeedback) {
            borderClass = rowCorrect
              ? 'border-[#15803D] bg-[#DCFCE7]/50'
              : 'border-[#B91C1C] bg-[#FEE2E2]/50';
          } else if (selectedChip) {
            borderClass = 'border-[#005A9C] bg-[#EBF4FC]/40';
          }

          return (
            <div
              key={row.id}
              onDragOver={(e) => {
                if (!showFeedback) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.getData('text/plain');
                if (dropped && question.options.includes(dropped)) {
                  assignOption(row.id, dropped);
                }
              }}
              onClick={() => {
                if (selectedChip && !showFeedback) {
                  assignOption(row.id, selectedChip);
                }
              }}
              className={`rounded-md border p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${borderClass}`}
            >
              <div className="text-sm sm:text-base text-[#1A1F24] flex-1">{row.prompt}</div>

              <div
                className="flex items-center gap-2 shrink-0 md:w-72"
                onClick={(e) => e.stopPropagation()}
              >
                <select
                  aria-label={row.prompt}
                  disabled={showFeedback}
                  value={currentVal}
                  onChange={(e) => assignOption(row.id, e.target.value)}
                  className="w-full rounded border border-[#94A3B8] bg-white px-3 py-2 text-sm font-medium text-[#1A1F24] focus:outline-none focus:border-[#005A9C] focus:ring-1 focus:ring-[#005A9C]"
                >
                  <option value="">-- Select Option --</option>
                  {question.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                {currentVal && !showFeedback && (
                  <button
                    type="button"
                    onClick={() => assignOption(row.id, '')}
                    title="Clear selection"
                    className="p-2 rounded border border-[#C5D1DC] bg-white hover:bg-[#F1F5F9] text-[#52606D]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {mode === 'practice' && !showFeedback && (
        <div className="mt-5">
          <button
            type="button"
            onClick={onCheckAnswer}
            disabled={filledCount === 0}
            className="px-4 py-2 rounded font-semibold text-sm bg-[#005A9C] hover:bg-[#003E6B] disabled:opacity-45 text-white transition-colors"
          >
            Check Answer
          </button>
        </div>
      )}

      {showFeedback && grade && (
        <PbqExplanationPanel
          question={question}
          grade={grade}
          items={question.rows.map((r) => ({
            label: r.prompt,
            expected: r.correctOption,
            explanation: r.explanation,
            correct: grade.subResults?.[r.id],
          }))}
        />
      )}
    </div>
  );
}
