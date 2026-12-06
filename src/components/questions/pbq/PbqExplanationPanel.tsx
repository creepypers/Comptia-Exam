import { BookOpen, CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import type { Question, QuestionGradeResult } from '../../../types/exam';

interface PbqExplanationPanelProps {
  question: Question;
  grade: QuestionGradeResult;
  items: { label: string; expected: string; explanation: string; correct?: boolean }[];
}

export function PbqExplanationPanel({ question, grade, items }: PbqExplanationPanelProps) {
  return (
    <div
      className={`mt-6 rounded-md border-2 p-4 sm:p-5 ${
        grade.isCorrect ? 'border-[#15803D] bg-[#F0FDF4]' : 'border-[#B91C1C] bg-[#FEF2F2]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-black/10">
        <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
          {grade.isCorrect ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
              <span className="text-[#15803D]">
                Correct ({grade.earnedPoints}/{grade.maxPoints} parts matched)
              </span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 text-[#B91C1C]" />
              <span className="text-[#B91C1C]">
                {grade.earnedPoints > 0
                  ? `Partial Match (${grade.earnedPoints}/${grade.maxPoints} parts correct)`
                  : `Incorrect (0/${grade.maxPoints} parts correct)`}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 space-y-2.5 text-sm">
        {items.map((item, i) => (
          <div
            key={i}
            className={`rounded p-3 border ${
              item.correct === true
                ? 'bg-white border-[#86EFAC]'
                : item.correct === false
                  ? 'bg-white border-[#FCA5A5]'
                  : 'bg-white border-black/10'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold text-[#1A1F24]">{item.label}</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#EBF4FC] text-[#003E6B] border border-[#C5D1DC]">
                Answer: {item.expected}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#334155] mt-1.5 whitespace-pre-line leading-relaxed">
              {item.explanation}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-black/10 flex flex-wrap items-center justify-between gap-2 text-xs">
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
  );
}
