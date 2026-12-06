import { BookOpen, CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import type { McqQuestion } from '../../types/exam';

interface McqExplanationPanelProps {
  question: McqQuestion;
  userSelected: string[];
  isCorrect: boolean;
}

export function McqExplanationPanel({
  question,
  userSelected,
  isCorrect,
}: McqExplanationPanelProps) {
  const incorrectEntries = question.options.filter(
    (opt) => !question.correctAnswers.includes(opt.letter)
  );

  return (
    <div
      className={`mt-6 rounded-md border-2 p-4 sm:p-5 ${
        isCorrect ? 'border-[#15803D] bg-[#F0FDF4]' : 'border-[#B91C1C] bg-[#FEF2F2]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/10">
        <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
          {isCorrect ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
              <span className="text-[#15803D]">
                Correct — Answer: {question.correctAnswers.join(', ')}
              </span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 text-[#B91C1C]" />
              <span className="text-[#B91C1C]">
                Incorrect — Your Answer:{' '}
                {userSelected.length > 0 ? userSelected.join(', ') : 'None'} | Correct Answer:{' '}
                {question.correctAnswers.join(', ')}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 space-y-3 text-sm text-[#1A1F24] leading-relaxed">
        <div>
          <h4 className="font-semibold text-[#15803D] mb-1">
            Why {question.correctAnswers.join(', ')} {question.correctAnswers.length > 1 ? 'are' : 'is'} correct:
          </h4>
          <p className="whitespace-pre-line">{question.correctExplanation}</p>
        </div>

        {incorrectEntries.length > 0 && (
          <div className="pt-2 border-t border-black/10">
            <h4 className="font-semibold text-[#52606D] mb-2">Incorrect Options Breakdown:</h4>
            <ul className="space-y-2">
              {incorrectEntries.map((opt) => {
                const exp = question.incorrectExplanations[opt.letter];
                if (!exp) return null;
                return (
                  <li key={opt.letter} className="bg-white/80 rounded p-2.5 border border-black/5">
                    <span className="font-semibold text-[#1A1F24]">
                      {opt.letter}. {opt.text}
                    </span>
                    <p className="text-xs sm:text-sm text-[#334155] mt-1">{exp}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#003E6B] bg-[#EBF4FC] px-2.5 py-1 rounded border border-[#C5D1DC]">
            <BookOpen className="w-3.5 h-3.5" />
            {question.objective}
          </span>

          <a
            href={question.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#005A9C] hover:underline"
          >
            <span>Professor Messer Video</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
