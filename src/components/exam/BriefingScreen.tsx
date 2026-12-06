import { useState } from 'react';
import { AlertCircle, ArrowLeft, Clock, FileCheck2, Play } from 'lucide-react';
import type { ExamId } from '../../types/exam';

interface BriefingScreenProps {
  examId: ExamId;
  examLabel?: string;
  totalQuestions: number;
  pbqCount: number;
  mcqCount: number;
  durationMinutes: number;
  onBeginExam: () => void;
  onCancel: () => void;
}

export function BriefingScreen({
  examId,
  examLabel,
  totalQuestions,
  pbqCount,
  mcqCount,
  durationMinutes,
  onBeginExam,
  onCancel,
}: BriefingScreenProps) {
  const [acceptedNda, setAcceptedNda] = useState(false);
  const displayLabel = examLabel ?? `Practice Exam ${examId}`;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F8]">
      <header className="bg-[#005A9C] text-white border-b border-[#003E6B] px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="bg-white text-[#005A9C] font-extrabold text-xs px-2 py-0.5 rounded-[2px]">
            CompTIA
          </span>
          <span className="font-semibold text-sm sm:text-base">
            CompTIA Security+ (SY0-701) — Candidate Exam Agreement
          </span>
        </div>
        <span className="text-xs bg-[#003E6B] border border-[#3B82B6] px-2.5 py-1 rounded-[2px]">
          {displayLabel}
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-2xl w-full bg-white rounded-[2px] border border-[#9CB8D0] shadow-sm overflow-hidden">
          <div className="bg-[#D8E5F0] border-b border-[#9CB8D0] px-5 py-3 flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#005A9C]" />
            <h1 className="font-bold text-base sm:text-lg text-[#003E6B]">
              Exam Mode Briefing — {displayLabel}
            </h1>
          </div>

          <div className="p-5 sm:p-6 space-y-4 text-sm text-[#1A1F24] leading-relaxed">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-[2px] border border-[#C5D1DC] bg-[#F8FAFC] p-3">
                <div className="text-xs text-[#52606D] uppercase font-semibold">Exam Code</div>
                <div className="font-bold text-[#003E6B] mt-0.5">CompTIA SY0-701</div>
              </div>
              <div className="rounded-[2px] border border-[#C5D1DC] bg-[#F8FAFC] p-3">
                <div className="text-xs text-[#52606D] uppercase font-semibold">Questions</div>
                <div className="font-bold text-[#003E6B] mt-0.5">
                  {totalQuestions} ({pbqCount} PBQs + {mcqCount} MCQs)
                </div>
              </div>
              <div className="rounded-[2px] border border-[#C5D1DC] bg-[#F8FAFC] p-3">
                <div className="text-xs text-[#52606D] uppercase font-semibold">Time Limit</div>
                <div className="font-bold text-[#003E6B] mt-0.5 flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {durationMinutes}:00 Minutes
                </div>
              </div>
            </div>

            <div className="rounded-[2px] border border-[#C5D1DC] bg-[#FAFBFD] p-3.5 text-xs sm:text-sm text-[#334155] space-y-2 max-h-48 overflow-y-auto pv-scrollbar">
              <p className="font-bold text-[#003E6B]">CompTIA Candidate Testing Agreement</p>
              <ul className="space-y-1.5 list-disc pl-5">
                {pbqCount > 0 && (
                  <li>
                    The first {pbqCount} question{pbqCount > 1 ? 's are' : ' is a'}{' '}
                    <strong>Performance-Based Question{pbqCount > 1 ? 's' : ''} (PBQs)</strong>.
                    You may flag PBQs and return to them via <strong>Navigator / Item Review</strong>.
                  </li>
                )}
                <li>
                  Use <strong>Highlight</strong> to mark keywords in question stems, and{' '}
                  <strong>Strikethrough</strong> (or right-click) to eliminate incorrect choices.
                </li>
                <li>
                  Use <strong>Whiteboard</strong>, <strong>Calculator</strong>, and{' '}
                  <strong>Comment</strong> from the top toolbar at any time.
                </li>
                <li>
                  When the timer reaches <strong>00:00</strong>, your exam is automatically submitted
                  and scored.
                </li>
              </ul>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-[2px] border border-[#005A9C] bg-[#EBF4FC] cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedNda}
                onChange={(e) => setAcceptedNda(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded-[2px] border-[#005A9C] text-[#005A9C]"
              />
              <span className="text-xs sm:text-sm font-semibold text-[#003E6B]">
                Yes, I accept the terms of the CompTIA Candidate Agreement and am ready to begin.
              </span>
            </label>

            <div className="rounded-[2px] border border-[#FDE68A] bg-[#FEF3C7]/60 p-2.5 flex items-start gap-2 text-xs text-[#92400E]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                The timer starts immediately once you click <strong>Begin Exam</strong>.
              </span>
            </div>
          </div>

          <div className="bg-[#D8E5F0] border-t border-[#9CB8D0] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-sm font-semibold border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[#1A1F24]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Launcher</span>
            </button>

            <button
              type="button"
              disabled={!acceptedNda}
              onClick={onBeginExam}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-[2px] text-sm font-bold bg-[#005A9C] hover:bg-[#003E6B] disabled:opacity-45 disabled:cursor-not-allowed text-white shadow-sm transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Begin Exam</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
