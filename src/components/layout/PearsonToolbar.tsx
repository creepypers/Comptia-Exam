import { Calculator, FileText, Flag, Home, LayoutGrid } from 'lucide-react';
import { SY0_701_DOMAINS } from '../../engine/domains';
import type { DomainNumber, ExamMode } from '../../types/exam';

interface PearsonToolbarProps {
  mode: ExamMode;
  domain: DomainNumber;
  isFlagged: boolean;
  answeredCount: number;
  flaggedCount: number;
  totalQuestions: number;
  whiteboardOpen: boolean;
  calculatorOpen: boolean;
  onToggleFlag: () => void;
  onToggleWhiteboard: () => void;
  onToggleCalculator: () => void;
  onOpenReview: () => void;
  onExitPractice?: () => void;
}

export function PearsonToolbar({
  mode,
  domain,
  isFlagged,
  answeredCount,
  flaggedCount,
  totalQuestions,
  whiteboardOpen,
  calculatorOpen,
  onToggleFlag,
  onToggleWhiteboard,
  onToggleCalculator,
  onOpenReview,
  onExitPractice,
}: PearsonToolbarProps) {
  const domainInfo = SY0_701_DOMAINS[domain];

  return (
    <div className="bg-[#E8EEF3] border-b border-[#C5D1DC] text-[#1A1F24] shrink-0">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleFlag}
            aria-pressed={isFlagged}
            title="Flag for Review (Alt+F)"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
              isFlagged
                ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                : 'bg-white border-[#C5D1DC] text-[#1A1F24] hover:bg-[#F8FAFC]'
            }`}
          >
            <Flag
              className={`w-3.5 h-3.5 ${isFlagged ? 'fill-[#D97706] text-[#D97706]' : 'text-[#52606D]'}`}
            />
            <span>{isFlagged ? 'Flagged' : 'Flag for Review'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleWhiteboard}
            aria-pressed={whiteboardOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
              whiteboardOpen
                ? 'bg-[#EBF4FC] border-[#005A9C] text-[#005A9C]'
                : 'bg-white border-[#C5D1DC] text-[#1A1F24] hover:bg-[#F8FAFC]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Whiteboard</span>
          </button>

          <button
            type="button"
            onClick={onToggleCalculator}
            aria-pressed={calculatorOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
              calculatorOpen
                ? 'bg-[#EBF4FC] border-[#005A9C] text-[#005A9C]'
                : 'bg-white border-[#C5D1DC] text-[#1A1F24] hover:bg-[#F8FAFC]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Calculator</span>
          </button>

          <button
            type="button"
            onClick={onOpenReview}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border bg-white border-[#C5D1DC] text-[#1A1F24] hover:bg-[#F8FAFC]"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#005A9C]" />
            <span>Item Review</span>
            <span className="text-[11px] text-[#52606D] hidden md:inline">
              ({answeredCount}/{totalQuestions}
              {flaggedCount > 0 ? ` · ${flaggedCount} flagged` : ''})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {mode === 'practice' && (
            <>
              <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded bg-white border border-[#C5D1DC] text-[11px] font-medium text-[#003E6B]">
                Domain {domainInfo.code}: {domainInfo.title}
              </span>
              {onExitPractice && (
                <button
                  type="button"
                  onClick={onExitPractice}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border bg-white border-[#C5D1DC] text-[#1A1F24] hover:bg-[#F8FAFC]"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Exit</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
