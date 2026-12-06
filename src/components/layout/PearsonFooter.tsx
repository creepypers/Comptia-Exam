import { ChevronLeft, ChevronRight, Flag, LayoutGrid, LogOut } from 'lucide-react';

interface PearsonFooterProps {
  canGoPrevious: boolean;
  isLastQuestion: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onOpenReview: () => void;
  onRequestEndExam: () => void;
}

export function PearsonFooter({
  canGoPrevious,
  isLastQuestion,
  onPrevious,
  onNext,
  onOpenReview,
  onRequestEndExam,
}: PearsonFooterProps) {
  return (
    <footer className="bg-[#005A9C] text-white border-t border-[#003E6B] shrink-0 select-none">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRequestEndExam}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs sm:text-sm font-semibold bg-[#7F1D1D] hover:bg-[#991B1B] text-white border border-[#FCA5A5]/40 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>End Exam</span>
          </button>

          <button
            type="button"
            onClick={onOpenReview}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs sm:text-sm font-semibold bg-[#003E6B] hover:bg-[#002D4F] text-white border border-[#3B82B6] transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Item Review</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!canGoPrevious}
            title="Previous (Alt+P)"
            className="inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 rounded-[2px] text-xs sm:text-sm font-semibold bg-[#003E6B] hover:bg-[#002D4F] disabled:opacity-45 disabled:pointer-events-none text-white border border-[#3B82B6] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {isLastQuestion ? (
            <button
              type="button"
              onClick={onOpenReview}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-[2px] text-xs sm:text-sm font-semibold bg-[#D97706] hover:bg-[#B45309] text-white border border-[#FDE68A]/50 transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Review Exam</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              title="Next (Alt+N)"
              className="inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 rounded-[2px] text-xs sm:text-sm font-semibold bg-white hover:bg-[#EBF4FC] text-[#003E6B] border border-white transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
