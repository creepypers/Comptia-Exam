import {
  Calculator,
  Eraser,
  FileText,
  Flag,
  Highlighter,
  Home,
  LayoutGrid,
  MessageSquare,
  Strikethrough,
} from 'lucide-react';
import { SY0_701_DOMAINS } from '../../engine/domains';
import type { DomainNumber, ExamMode } from '../../types/exam';

interface PearsonToolbarProps {
  mode: ExamMode;
  domain: DomainNumber;
  isFlagged: boolean;
  isMcq: boolean;
  highlightMode: boolean;
  hasHighlights: boolean;
  strikethroughMode: boolean;
  hasComment: boolean;
  answeredCount: number;
  flaggedCount: number;
  totalQuestions: number;
  whiteboardOpen: boolean;
  calculatorOpen: boolean;
  onToggleFlag: () => void;
  onToggleHighlightMode: () => void;
  onClearHighlights: () => void;
  onToggleStrikethroughMode: () => void;
  onOpenComment: () => void;
  onToggleWhiteboard: () => void;
  onToggleCalculator: () => void;
  onOpenReview: () => void;
  onExitPractice?: () => void;
}

export function PearsonToolbar({
  mode,
  domain,
  isFlagged,
  isMcq,
  highlightMode,
  hasHighlights,
  strikethroughMode,
  hasComment,
  answeredCount,
  flaggedCount,
  totalQuestions,
  whiteboardOpen,
  calculatorOpen,
  onToggleFlag,
  onToggleHighlightMode,
  onClearHighlights,
  onToggleStrikethroughMode,
  onOpenComment,
  onToggleWhiteboard,
  onToggleCalculator,
  onOpenReview,
  onExitPractice,
}: PearsonToolbarProps) {
  const domainInfo = SY0_701_DOMAINS[domain];

  return (
    <div className="bg-[#D8E5F0] border-b border-[#9CB8D0] text-[#1A1F24] shrink-0 select-none">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2">
        {/* Left Pearson VUE Tool Strip */}
        <div className="flex items-center flex-wrap gap-1.5">
          <div className="inline-flex items-center">
            <button
              type="button"
              onClick={onToggleHighlightMode}
              aria-pressed={highlightMode}
              title="Highlight text in question prompt"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs font-semibold border transition-colors ${
                highlightMode
                  ? 'bg-[#FEF08A] border-[#CA8A04] text-[#713F12]'
                  : 'bg-white border-[#9CB8D0] text-[#1A1F24] hover:bg-[#F8FAFC]'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5 text-[#CA8A04]" />
              <span>Highlight</span>
            </button>
            {hasHighlights && (
              <button
                type="button"
                onClick={onClearHighlights}
                title="Clear highlights on this question"
                aria-label="Clear highlights"
                className="ml-0.5 p-1 rounded-[2px] border border-[#9CB8D0] bg-white hover:bg-[#FEE2E2] text-[#52606D] hover:text-[#B91C1C]"
              >
                <Eraser className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {isMcq && (
            <button
              type="button"
              onClick={onToggleStrikethroughMode}
              aria-pressed={strikethroughMode}
              title="Toggle click-to-strike mode on MCQ options (or right-click any option)"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs font-semibold border transition-colors ${
                strikethroughMode
                  ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                  : 'bg-white border-[#9CB8D0] text-[#1A1F24] hover:bg-[#F8FAFC]'
              }`}
            >
              <Strikethrough className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Strikethrough</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleCalculator}
            aria-pressed={calculatorOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs font-semibold border transition-colors ${
              calculatorOpen
                ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B]'
                : 'bg-white border-[#9CB8D0] text-[#1A1F24] hover:bg-[#F8FAFC]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5 text-[#005A9C]" />
            <span className="hidden sm:inline">Calculator</span>
          </button>

          <button
            type="button"
            onClick={onToggleWhiteboard}
            aria-pressed={whiteboardOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs font-semibold border transition-colors ${
              whiteboardOpen
                ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B]'
                : 'bg-white border-[#9CB8D0] text-[#1A1F24] hover:bg-[#F8FAFC]'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-[#005A9C]" />
            <span className="hidden sm:inline">Whiteboard</span>
          </button>

          <button
            type="button"
            onClick={onOpenComment}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs font-semibold border bg-white border-[#9CB8D0] text-[#1A1F24] hover:bg-[#F8FAFC] relative"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#005A9C]" />
            <span className="hidden md:inline">Comment</span>
            {hasComment && (
              <span
                className="w-2 h-2 rounded-full bg-[#005A9C]"
                aria-label="Comment saved"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenReview}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs font-semibold border bg-white border-[#9CB8D0] text-[#1A1F24] hover:bg-[#F8FAFC]"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#005A9C]" />
            <span>Navigator</span>
            <span className="text-[11px] font-normal text-[#52606D] hidden lg:inline">
              ({answeredCount}/{totalQuestions}
              {flaggedCount > 0 ? ` · ${flaggedCount} flagged` : ''})
            </span>
          </button>
        </div>

        {/* Right Side: Domain (Practice) + Authentic Flag for Review Checkbox */}
        <div className="flex items-center gap-2 ml-auto">
          {mode === 'practice' && (
            <>
              <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded-[2px] bg-white border border-[#9CB8D0] text-[11px] font-semibold text-[#003E6B]">
                Domain {domainInfo.code}: {domainInfo.title}
              </span>
              {onExitPractice && (
                <button
                  type="button"
                  onClick={onExitPractice}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] text-xs font-semibold border bg-white border-[#9CB8D0] text-[#1A1F24] hover:bg-[#F8FAFC]"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Exit</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={onToggleFlag}
            aria-pressed={isFlagged}
            title="Flag for Review (Alt+F)"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-xs font-bold border transition-colors ${
              isFlagged
                ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                : 'bg-white border-[#9CB8D0] text-[#003E6B] hover:bg-[#F8FAFC]'
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-[1px] border flex items-center justify-center text-[10px] leading-none ${
                isFlagged
                  ? 'bg-[#D97706] border-[#B45309] text-white'
                  : 'bg-white border-[#64748B]'
              }`}
            >
              {isFlagged ? '✓' : ''}
            </span>
            <Flag
              className={`w-3.5 h-3.5 ${isFlagged ? 'fill-[#D97706] text-[#D97706]' : 'text-[#52606D]'}`}
            />
            <span>{isFlagged ? 'Flagged' : 'Flag for Review'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
