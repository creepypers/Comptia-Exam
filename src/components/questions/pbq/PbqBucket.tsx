import { useState } from 'react';
import { GripVertical, Plus, X } from 'lucide-react';
import { gradeQuestion } from '../../../engine/scoring';
import type { ExamMode, PbqBucketQuestion, UserAnswer } from '../../../types/exam';
import { PbqExplanationPanel } from './PbqExplanationPanel';
import { PbqHeader } from './PbqHeader';

interface PbqBucketProps {
  question: PbqBucketQuestion;
  mode: ExamMode;
  answer: Extract<UserAnswer, { kind: 'pbq-bucket' }> | undefined;
  isChecked: boolean;
  onChangeAnswer: (buckets: Record<string, string[]>) => void;
  onCheckAnswer: () => void;
}

export function PbqBucket({
  question,
  mode,
  answer,
  isChecked,
  onChangeAnswer,
  onCheckAnswer,
}: PbqBucketProps) {
  const buckets = answer?.buckets ?? {};
  const [selectedChip, setSelectedChip] = useState<string | null>(null);
  const showFeedback = mode === 'practice' && isChecked;
  const grade = showFeedback ? gradeQuestion(question, answer) : null;

  const placedItems = new Set<string>();
  for (const list of Object.values(buckets)) {
    for (const item of list) placedItems.add(item);
  }

  function placeItem(bucketId: string, item: string) {
    if (showFeedback) return;
    const next: Record<string, string[]> = {};
    for (const b of question.buckets) {
      next[b.id] = (buckets[b.id] ?? []).filter((x) => x !== item);
    }
    next[bucketId] = [...(next[bucketId] ?? []), item];
    onChangeAnswer(next);
    setSelectedChip(null);
  }

  function removeItem(bucketId: string, item: string) {
    if (showFeedback) return;
    const next = { ...buckets };
    next[bucketId] = (next[bucketId] ?? []).filter((x) => x !== item);
    onChangeAnswer(next);
  }

  return (
    <div className="max-w-5xl mx-auto">
      <PbqHeader
        subtitle={
          question.allItemsUsed
            ? 'Drag or tap an item to place it into the target locations. All items will be used once.'
            : 'Drag or tap an item to place it into the target platforms. Not all items will be used.'
        }
        disabled={showFeedback}
        onReset={() => {
          onChangeAnswer({});
          setSelectedChip(null);
        }}
      />

      <p className="text-sm sm:text-base text-[#1A1F24] leading-relaxed mb-4">{question.prompt}</p>

      {/* Available Security Controls / Features */}
      <div className="mb-5 p-3.5 rounded-md border border-[#C5D1DC] bg-[#F8FAFC]">
        <div className="text-xs font-bold uppercase tracking-wider text-[#52606D] mb-2">
          Available Items{' '}
          {selectedChip ? `— Click a target container below to add "${selectedChip}"` : ''}
        </div>
        <div className="flex flex-wrap gap-2">
          {question.items.map((item) => {
            const isPlaced = placedItems.has(item);
            const isActive = selectedChip === item;
            return (
              <button
                key={item}
                type="button"
                disabled={showFeedback || isPlaced}
                draggable={!showFeedback && !isPlaced}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', item);
                }}
                onClick={() => setSelectedChip(isActive ? null : item)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs sm:text-sm font-medium transition-colors ${
                  isPlaced
                    ? 'bg-[#E2E8F0] border-[#CBD5E1] text-[#94A3B8] line-through cursor-not-allowed'
                    : isActive
                      ? 'bg-[#005A9C] border-[#003E6B] text-white shadow-sm'
                      : 'bg-white border-[#94A3B8] text-[#1A1F24] hover:border-[#005A9C] hover:bg-[#EBF4FC]'
                }`}
              >
                <GripVertical className="w-3.5 h-3.5 opacity-55" />
                <span>{item}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Target Buckets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {question.buckets.map((bucket) => {
          const itemsHere = buckets[bucket.id] ?? [];
          const bucketOk = grade?.subResults?.[bucket.id];

          let boxClass = 'border-[#C5D1DC] bg-white';
          if (showFeedback) {
            boxClass = bucketOk
              ? 'border-[#15803D] bg-[#DCFCE7]/40'
              : 'border-[#B91C1C] bg-[#FEE2E2]/40';
          } else if (selectedChip) {
            boxClass = 'border-[#005A9C] bg-[#EBF4FC]/40 ring-1 ring-[#005A9C]';
          }

          return (
            <div
              key={bucket.id}
              onDragOver={(e) => {
                if (!showFeedback) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.getData('text/plain');
                if (dropped && question.items.includes(dropped)) {
                  placeItem(bucket.id, dropped);
                }
              }}
              onClick={() => {
                if (selectedChip && !showFeedback) {
                  placeItem(bucket.id, selectedChip);
                }
              }}
              className={`rounded-md border p-4 flex flex-col justify-between min-h-[140px] transition-colors ${boxClass}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 pb-2 mb-3 border-b border-[#E2E8F0]">
                  <div>
                    <h3 className="font-bold text-sm sm:text-base text-[#003E6B]">
                      {bucket.title}
                    </h3>
                    {bucket.subtitle && (
                      <p className="text-xs text-[#52606D]">{bucket.subtitle}</p>
                    )}
                  </div>
                  {bucket.expectedCount !== undefined && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#E8EEF3] text-[#003E6B]">
                      {itemsHere.length}/{bucket.expectedCount}
                    </span>
                  )}
                </div>

                {itemsHere.length === 0 ? (
                  <div className="text-xs text-[#94A3B8] italic py-4 text-center border border-dashed border-[#CBD5E1] rounded">
                    {selectedChip ? 'Click here to place item' : 'Drop items here'}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {itemsHere.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#EBF4FC] border border-[#005A9C] text-[#003E6B] text-xs sm:text-sm font-medium"
                      >
                        <span>{item}</span>
                        {!showFeedback && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeItem(bucket.id, item);
                            }}
                            aria-label={`Remove ${item}`}
                            className="hover:text-[#B91C1C]"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {selectedChip && !showFeedback && (
                <div className="mt-3 pt-2 border-t border-dashed border-[#CBD5E1] flex items-center justify-center text-xs font-semibold text-[#005A9C]">
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Place &ldquo;{selectedChip}&rdquo; here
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
            onClick={onCheckAnswer}
            disabled={placedItems.size === 0}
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
          items={question.buckets.map((b) => ({
            label: b.subtitle ? `${b.title} (${b.subtitle})` : b.title,
            expected: b.correctItems.join(', '),
            explanation: b.explanation,
            correct: grade.subResults?.[b.id],
          }))}
        />
      )}
    </div>
  );
}
