import { Check, Strikethrough } from 'lucide-react';
import { gradeQuestion } from '../../engine/scoring';
import type { ExamMode, McqQuestion, UserAnswer } from '../../types/exam';
import { McqExplanationPanel } from './ExplanationPanel';

interface McqViewProps {
  question: McqQuestion;
  mode: ExamMode;
  answer: Extract<UserAnswer, { kind: 'mcq' }> | undefined;
  struckLetters: string[];
  isChecked: boolean;
  onChangeAnswer: (selected: string[]) => void;
  onToggleStrike: (letter: string) => void;
  onCheckAnswer: () => void;
}

function FormattedPrompt({ prompt }: { prompt: string }) {
  // Format prompts that contain inline " • " bullet lists (like A14) into readable bullets
  if (!prompt.includes(' • ')) {
    return <p className="text-sm sm:text-base text-[#1A1F24] leading-relaxed whitespace-pre-line">{prompt}</p>;
  }

  const segments = prompt.split(' • ');
  const intro = segments[0].trim();
  const rest = segments.slice(1);
  // Last bullet might contain the trailing question sentence after the last item
  const formattedBullets: string[] = [];
  let outro = '';

  rest.forEach((item, idx) => {
    if (idx === rest.length - 1) {
      const qMatch = item.match(/^(.*?)\s+((?:Which|What|How)\s+of\s+the\s+following.+)$/i);
      if (qMatch) {
        formattedBullets.push(qMatch[1].trim());
        outro = qMatch[2].trim();
        return;
      }
    }
    formattedBullets.push(item.trim());
  });

  return (
    <div className="space-y-3 text-sm sm:text-base text-[#1A1F24] leading-relaxed">
      {intro && <p>{intro}</p>}
      <ul className="list-disc pl-6 space-y-1 text-[#1A1F24]">
        {formattedBullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>
      {outro && <p className="font-medium">{outro}</p>}
    </div>
  );
}

export function McqView({
  question,
  mode,
  answer,
  struckLetters,
  isChecked,
  onChangeAnswer,
  onToggleStrike,
  onCheckAnswer,
}: McqViewProps) {
  const selected = answer?.selected ?? [];
  const isMulti = question.selectCount > 1;
  const showFeedback = mode === 'practice' && isChecked;
  const grade = showFeedback ? gradeQuestion(question, answer) : null;

  function handleSelect(letter: string) {
    if (showFeedback) return;
    if (!isMulti) {
      onChangeAnswer([letter]);
      return;
    }
    if (selected.includes(letter)) {
      onChangeAnswer(selected.filter((l) => l !== letter));
      return;
    }
    if (selected.length >= question.selectCount) {
      // Replace the oldest selection if already at max count
      onChangeAnswer([...selected.slice(1), letter]);
      return;
    }
    onChangeAnswer([...selected, letter]);
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-[#E8EEF3] text-[#003E6B] border border-[#C5D1DC]">
          {isMulti
            ? `Select ${question.selectCount} (${selected.length}/${question.selectCount} selected)`
            : 'Multiple Choice — Choose one'}
        </span>
        <span className="text-[11px] text-[#52606D]">
          Tip: Right-click or use Strike icon to cross out options
        </span>
      </div>

      <FormattedPrompt prompt={question.prompt} />

      {question.exhibit && (
        <pre className="my-4 p-3.5 sm:p-4 rounded border border-[#C5D1DC] bg-[#F8FAFC] text-[#0F172A] font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed">
          {question.exhibit}
        </pre>
      )}

      <div className="mt-5 space-y-2.5" role={isMulti ? 'group' : 'radiogroup'}>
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
              className={`flex items-stretch rounded border transition-colors ${cardClass}`}
            >
              <button
                type="button"
                role={isMulti ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                onClick={() => handleSelect(opt.letter)}
                className="flex-1 text-left px-3.5 py-3 flex items-start gap-3 min-w-0"
              >
                <span
                  className={`mt-0.5 w-5 h-5 shrink-0 flex items-center justify-center border text-xs font-bold ${
                    isMulti ? 'rounded-sm' : 'rounded-full'
                  } ${
                    isSelected
                      ? 'bg-[#005A9C] border-[#005A9C] text-white'
                      : 'bg-white border-[#64748B] text-[#52606D]'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5" /> : null}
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
            className="px-4 py-2 rounded font-semibold text-sm bg-[#005A9C] hover:bg-[#003E6B] disabled:opacity-45 text-white transition-colors"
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
