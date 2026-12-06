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
  const displayLabel = examLabel ?? `Practice Exam ${examId}`;
  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F8]">
      <header className="bg-[#005A9C] text-white border-b border-[#003E6B] px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="bg-white text-[#005A9C] font-extrabold text-xs px-2 py-0.5 rounded-sm">
            CompTIA
          </span>
          <span className="font-semibold text-sm sm:text-base">
            CompTIA Security+ (SY0-701) — Candidate Exam Instructions
          </span>
        </div>
        <span className="text-xs bg-[#003E6B] border border-[#3B82B6] px-2.5 py-1 rounded">
          {displayLabel}
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-2xl w-full bg-white rounded-md border border-[#C5D1DC] shadow-sm overflow-hidden">
          <div className="bg-[#E8EEF3] border-b border-[#C5D1DC] px-5 py-3.5 flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#005A9C]" />
            <h1 className="font-bold text-base sm:text-lg text-[#003E6B]">
              Exam Mode Briefing — {displayLabel}
            </h1>
          </div>

          <div className="p-5 sm:p-6 space-y-4 text-sm text-[#1A1F24] leading-relaxed">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded border border-[#C5D1DC] bg-[#F8FAFC] p-3">
                <div className="text-xs text-[#52606D] uppercase font-semibold">Exam Code</div>
                <div className="font-bold text-[#003E6B] mt-0.5">CompTIA SY0-701</div>
              </div>
              <div className="rounded border border-[#C5D1DC] bg-[#F8FAFC] p-3">
                <div className="text-xs text-[#52606D] uppercase font-semibold">Questions</div>
                <div className="font-bold text-[#003E6B] mt-0.5">
                  {totalQuestions} ({pbqCount} PBQs + {mcqCount} MCQs)
                </div>
              </div>
              <div className="rounded border border-[#C5D1DC] bg-[#F8FAFC] p-3">
                <div className="text-xs text-[#52606D] uppercase font-semibold">Time Limit</div>
                <div className="font-bold text-[#003E6B] mt-0.5 flex items-center gap-1">
                  <Clock className="w-4 h-4" /> {durationMinutes}:00 Minutes
                </div>
              </div>
            </div>

            <ul className="space-y-2 list-disc pl-5 text-[#334155]">
              {pbqCount > 0 && (
                <li>
                  The first {pbqCount} question{pbqCount > 1 ? 's are' : ' is a'}{' '}
                  <strong>Performance-Based Question{pbqCount > 1 ? 's' : ''} (PBQs)</strong>. As
                  on the real CompTIA exam, you may flag PBQs and return to them via{' '}
                  <strong>Item Review</strong>.
                </li>
              )}
              <li>
                Right-click any multiple-choice option (or click the Strike icon) to{' '}
                <strong>cross out eliminated choices</strong>.
              </li>
              <li>
                You can open the <strong>Whiteboard</strong> or <strong>Calculator</strong> from the
                toolbar at any time. Your progress is saved automatically.
              </li>
              <li>
                When the timer reaches <strong>00:00</strong>, your exam will be submitted and
                scored automatically.
              </li>
            </ul>

            <div className="rounded border border-[#FDE68A] bg-[#FEF3C7]/60 p-3 flex items-start gap-2.5 text-xs text-[#92400E]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                The timer starts as soon as you click <strong>Begin Exam</strong>.
              </span>
            </div>
          </div>

          <div className="bg-[#E8EEF3] border-t border-[#C5D1DC] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-sm font-medium border border-[#94A3B8] bg-white hover:bg-[#F8FAFC] text-[#1A1F24]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Launcher</span>
            </button>

            <button
              type="button"
              onClick={onBeginExam}
              className="inline-flex items-center gap-2 px-5 py-2 rounded text-sm font-bold bg-[#005A9C] hover:bg-[#003E6B] text-white shadow-sm transition-colors"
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
