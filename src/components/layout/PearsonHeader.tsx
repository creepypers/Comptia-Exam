import { Clock, Eye, EyeOff } from 'lucide-react';
import { formatTimeRemaining, getTimerSeverity } from '../../engine/timer';
import type { ExamId, ExamMode } from '../../types/exam';

interface PearsonHeaderProps {
  examId: ExamId;
  examLabel?: string;
  mode: ExamMode;
  currentNumber: number;
  totalQuestions: number;
  remainingSeconds: number;
  hideTimer: boolean;
  onToggleHideTimer: () => void;
}

export function PearsonHeader({
  examId,
  examLabel,
  mode,
  currentNumber,
  totalQuestions,
  remainingSeconds,
  hideTimer,
  onToggleHideTimer,
}: PearsonHeaderProps) {
  const severity = getTimerSeverity(remainingSeconds);
  const timerColorClass =
    severity === 'critical'
      ? 'bg-[#B91C1C] text-white border-[#FCA5A5] animate-pulse'
      : severity === 'warning'
        ? 'bg-[#D97706] text-white border-[#FDE68A]'
        : 'bg-[#003E6B]/70 text-white border-[#3B82B6] hover:bg-[#003E6B]';

  return (
    <header className="bg-[#005A9C] text-white border-b border-[#003E6B] select-none shrink-0">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="bg-white text-[#005A9C] font-extrabold text-[11px] sm:text-xs px-2 py-0.5 rounded-[2px] tracking-wide shrink-0">
            CompTIA
          </div>
          <div className="truncate">
            <span className="font-semibold text-xs sm:text-sm tracking-tight">
              CompTIA Security+ (SY0-701) — {examLabel ?? `Practice Exam ${examId}`}
            </span>
            {mode === 'practice' && (
              <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-[2px] text-[10px] font-bold bg-[#D8E5F0] text-[#003E6B] uppercase tracking-wider">
                Practice Mode
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center sm:flex-col sm:items-end gap-2 sm:gap-0.5 text-xs ml-auto">
          {mode === 'exam' ? (
            <button
              type="button"
              onClick={onToggleHideTimer}
              title="Click to show/hide timer"
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] border font-mono text-xs transition-colors ${timerColorClass}`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline font-sans text-[11px] opacity-95">
                Time Remaining
              </span>
              <span className="font-bold">
                {hideTimer ? 'Hidden' : formatTimeRemaining(remainingSeconds)}
              </span>
              {hideTimer ? (
                <Eye className="w-3 h-3 opacity-80" />
              ) : (
                <EyeOff className="w-3 h-3 opacity-80" />
              )}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-[#003E6B]/70 border border-[#3B82B6] text-[11px]">
              <Clock className="w-3 h-3" />
              Untimed
            </span>
          )}

          <div
            className="font-semibold text-xs sm:text-[13px] tracking-tight whitespace-nowrap px-1"
            aria-label={`Question ${currentNumber} of ${totalQuestions}`}
          >
            Question {currentNumber} of {totalQuestions}
          </div>
        </div>
      </div>
    </header>
  );
}
