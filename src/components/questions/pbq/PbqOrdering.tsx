import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { gradeQuestion } from '../../../engine/scoring';
import type { ExamMode, PbqOrderingQuestion, UserAnswer } from '../../../types/exam';
import { PbqExplanationPanel } from './PbqExplanationPanel';
import { PbqHeader } from './PbqHeader';

interface PbqOrderingProps {
  question: PbqOrderingQuestion;
  mode: ExamMode;
  answer: Extract<UserAnswer, { kind: 'pbq-ordering' }> | undefined;
  isChecked: boolean;
  onChangeAnswer: (order: string[]) => void;
  onCheckAnswer: () => void;
}

export function PbqOrdering({
  question,
  mode,
  answer,
  isChecked,
  onChangeAnswer,
  onCheckAnswer,
}: PbqOrderingProps) {
  const order = answer?.order?.length === question.items.length ? answer.order : question.items;
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const showFeedback = mode === 'practice' && isChecked;
  const grade = showFeedback ? gradeQuestion(question, { kind: 'pbq-ordering', order }) : null;

  function moveItem(from: number, to: number) {
    if (showFeedback) return;
    if (to < 0 || to >= order.length || from === to) return;
    const next = [...order];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChangeAnswer(next);
  }

  return (
    <div className="max-w-3xl mx-auto">
      <PbqHeader
        subtitle="Drag rows or use the Up / Down buttons to arrange the steps from first (1) to last (7)."
        disabled={showFeedback}
        onReset={() => onChangeAnswer([...question.items])}
      />

      <p className="text-sm sm:text-base text-[#1A1F24] leading-relaxed mb-4">{question.prompt}</p>

      <div className="space-y-2">
        {order.map((step, idx) => {
          const isStepCorrect = showFeedback && question.correctOrder[idx] === step;
          let rowClass = 'bg-white border-[#C5D1DC]';
          if (showFeedback) {
            rowClass = isStepCorrect
              ? 'bg-[#DCFCE7]/60 border-[#15803D]'
              : 'bg-[#FEE2E2]/60 border-[#B91C1C]';
          } else if (dragIndex === idx) {
            rowClass = 'bg-[#EBF4FC] border-[#005A9C]';
          }

          return (
            <div
              key={step}
              draggable={!showFeedback}
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => {
                if (!showFeedback) e.preventDefault();
              }}
              onDrop={() => {
                if (dragIndex !== null) {
                  moveItem(dragIndex, idx);
                  setDragIndex(null);
                }
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`rounded-md border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${rowClass}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <GripVertical className="w-4 h-4 text-[#94A3B8] shrink-0" />
                <span className="w-6 h-6 rounded-full bg-[#005A9C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="font-semibold text-sm sm:text-base text-[#1A1F24]">{step}</span>
              </div>

              {!showFeedback && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    aria-label={`Move ${step} up`}
                    className="p-1.5 rounded border border-[#C5D1DC] bg-white hover:bg-[#F1F5F9] disabled:opacity-35"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === order.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    aria-label={`Move ${step} down`}
                    className="p-1.5 rounded border border-[#C5D1DC] bg-white hover:bg-[#F1F5F9] disabled:opacity-35"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {mode === 'practice' && !showFeedback && (
        <div className="mt-5">
          <button
            type="button"
            onClick={() => {
              if (!answer) onChangeAnswer([...order]);
              onCheckAnswer();
            }}
            className="px-4 py-2 rounded font-semibold text-sm bg-[#005A9C] hover:bg-[#003E6B] text-white transition-colors"
          >
            Check Answer
          </button>
        </div>
      )}

      {showFeedback && grade && (
        <PbqExplanationPanel
          question={question}
          grade={grade}
          items={[
            {
              label: 'Correct Incident Response Sequence',
              expected: question.correctOrder.join(' -> '),
              explanation: question.explanation,
              correct: grade.isCorrect,
            },
          ]}
        />
      )}
    </div>
  );
}
