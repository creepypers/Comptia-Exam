import { Check, Strikethrough } from 'lucide-react';
import { gradeQuestion } from '../../engine/scoring';
import type { ExamMode, McqQuestion, TextRange, UserAnswer } from '../../types/exam';
import { McqExplanationPanel } from './ExplanationPanel';
import { HighlightableText } from './HighlightableText';

interface McqViewProps {
  question: McqQuestion;
  mode: ExamMode;
  answer: Extract<UserAnswer, { kind: 'mcq' }> | undefined;
  struckLetters: string[];
  highlights: readonly TextRange[];
  highlightMode: boolean;
  strikethroughMode: boolean;
  isChecked: boolean;
  onChangeAnswer: (selected: string[]) => void;
  onToggleStrike: (letter: string) => void;
  onAddHighlight: (range: TextRange) => void;
  onRemoveHighlight: (rangeIndex: number) => void;
  onCheckAnswer: () => void;
}

function formatBulletPrompt(prompt: string): string {
  if (!prompt.includes(' • ')) return prompt;
  // Format inline bullets onto separate lines while preserving exact offset stability
  return prompt.replace(/ • /g, '\n• ');
}

export function McqView({
  question,
  mode,
  answer,
  struckLetters,
  highlights,
  highlightMode,
  strikethroughMode,
  isChecked,
  onChangeAnswer,
  onToggleStrike,
  onAddHighlight,
  onRemoveHighlight,
  onCheckAnswer,
}: McqViewProps) {
  const selected = answer?.selected ?? [];
  const isMulti = question.selectCount > 1;
  const showFeedback = mode === 'practice' && isChecked;
  const grade = showFeedback ? gradeQuestion(question, answer) : null;
  const formattedPrompt = formatBulletPrompt(question.prompt);

  function handleSelect(letter: string) {
    if (showFeedback) return;
    if (strikethroughMode) {
      onToggleStrike(letter);
      return;
    }
    if (!isMulti) {
      onChangeAnswer([letter]);
      return;
    }
    if (selected.includes(letter)) {
      onChangeAnswer(selected.filter((l) => l !== letter));
      return;
    }
    if (selected.length >= question.selectCount) {
      onChangeAnswer([...selected.slice(1), letter]);
      return;
    }
    onChangeAnswer([...selected, letter]);
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[2px] text-xs font-semibold bg-[#D8E5F0] text-[#003E6B] border border-[#9CB8D0]">
          {isMulti
            ? `Select ${question.selectCount} (${selected.length}/${question.selectCount} selected)`
            : 'Multiple Choice — Choose one'}
        </span>
        <span className="text-[11px] text-[#52606D]">
          {highlightMode
            ? 'Highlight Mode ON: Select text in prompt to highlight (click highlight to remove)'
            : strikethroughMode
              ? 'Strikethrough Mode ON: Click any option to cross it out'
              : 'Tip: Right-click or enable Strikethrough to cross out options'}
        </span>
      </div>

      <HighlightableText
        text={formattedPrompt}
        ranges={highlights}
        highlightMode={highlightMode}
        readOnly={showFeedback}
        onAddHighlight={onAddHighlight}
        onRemoveHighlight={onRemoveHighlight}
      />

      {question.exhibit && (
        <pre className="my-4 p-3.5 sm:p-4 rounded-[2px] border border-[#9CB8D0] bg-[#F8FAFC] text-[#0F172A] font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
          {question.exhibit}
        </pre>
      )}

      <div className="mt-5 space-y-2" role={isMulti ? 'group' : 'radiogroup'}>
        {question.options.map((opt) => {
          const isSelected = selected.includes(opt.letter);
          const isStruck = struckLetters.includes(opt.letter);
          const isCorrectOption = question.correctAnswers.includes(opt.letter);

          let cardClass = 'bg-white border-[#C5D1DC] hover:border-[#005A9C] hover:bg-[#F8FBFE]';
          if (showFeedback) {
            if (isCorrectOption) {
              cardClass = 'bg-[#DCFCE7] border-[#15803D]';
            } else if (isSelected && !isCorrectOption) {
              cardClass = 'bg-[#FEE2E2] border-[#B91C1C]';
            } else {
              cardClass = 'bg-white border-[#E2E8F0] opacity-75';
            }
          } else if (isSelected) {
            cardClass = 'bg-[#EBF4FC] border-[#005A9C] ring-1 ring-[#005A9C]';
          }

          return (
            <div
              key={opt.letter}
              onContextMenu={(e) => {
                e.preventDefault();
                onToggleStrike(opt.letter);
              }}
              className={`flex items-stretch rounded-[2px] border transition-colors ${cardClass}`}
            >
              <button
                type="button"
                role={isMulti ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                onClick={() => handleSelect(opt.letter)}
                className="flex-1 text-left px-3.5 py-2.5 flex items-start gap-3 min-w-0"
              >
                <span
                  className={`mt-0.5 w-4 h-4 shrink-0 flex items-center justify-center border text-[11px] font-bold ${
                    isMulti ? 'rounded-[2px]' : 'rounded-full'
                  } ${
                    isSelected
                      ? 'bg-[#005A9C] border-[#005A9C] text-white'
                      : 'bg-white border-[#64748B] text-[#52606D]'
                  }`}
                >
                  {isSelected ? <Check className="w-3 h-3" /> : null}
                </span>

                <span
                  className={`text-sm sm:text-base leading-snug ${
                    isStruck ? 'line-through text-[#94A3B8]' : 'text-[#1A1F24]'
                  }`}
                >
                  <span className="font-semibold mr-1.5">{opt.letter}.</span>
                  <span>{opt.text}</span>
                </span>
              </button>

              {!showFeedback && (
                <button
                  type="button"
                  onClick={() => onToggleStrike(opt.letter)}
                  title={isStruck ? 'Remove strikethrough' : 'Strike out option'}
                  aria-label={`Strike out option ${opt.letter}`}
                  className={`px-2.5 border-l border-[#E2E8F0] flex items-center justify-center text-xs transition-colors ${
                    isStruck
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1A1F24]'
                  }`}
                >
                  <Strikethrough className="w-3.5 h-3.5" />
                </button>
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
            disabled={selected.length === 0}
            className="px-4 py-2 rounded-[2px] font-semibold text-sm bg-[#005A9C] hover:bg-[#003E6B] disabled:opacity-45 text-white transition-colors"
          >
            Check Answer
          </button>
        </div>
      )}

      {showFeedback && grade && (
        <McqExplanationPanel
          question={question}
          userSelected={selected}
          isCorrect={grade.isCorrect}
        />
      )}
    </div>
  );
}
