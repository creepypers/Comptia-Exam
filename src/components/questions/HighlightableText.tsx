import { useRef } from 'react';
import { splitTextWithHighlights } from '../../engine/highlights';
import type { TextRange } from '../../types/exam';

interface HighlightableTextProps {
  text: string;
  ranges: readonly TextRange[];
  highlightMode: boolean;
  readOnly?: boolean;
  onAddHighlight: (range: TextRange) => void;
  onRemoveHighlight: (rangeIndex: number) => void;
}

export function HighlightableText({
  text,
  ranges,
  highlightMode,
  readOnly = false,
  onAddHighlight,
  onRemoveHighlight,
}: HighlightableTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const segments = splitTextWithHighlights(text, ranges);

  function handleSelectionEnd() {
    if (readOnly || !highlightMode) return;
    const container = containerRef.current;
    const selection = window.getSelection();
    if (!container || !selection || selection.rangeCount === 0 || selection.isCollapsed) return;

    const range = selection.getRangeAt(0);
    if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
      return;
    }

    const preStart = document.createRange();
    preStart.selectNodeContents(container);
    preStart.setEnd(range.startContainer, range.startOffset);
    const start = preStart.toString().length;

    const preEnd = document.createRange();
    preEnd.selectNodeContents(container);
    preEnd.setEnd(range.endContainer, range.endOffset);
    const end = preEnd.toString().length;

    if (end > start) {
      onAddHighlight({ start, end });
    }
    selection.removeAllRanges();
  }

  return (
    <div
      ref={containerRef}
      onMouseUp={handleSelectionEnd}
      onTouchEnd={handleSelectionEnd}
      className={`text-sm sm:text-base text-[#1A1F24] leading-relaxed whitespace-pre-line ${
        highlightMode && !readOnly ? 'cursor-text selection:bg-[#FEF08A]' : ''
      }`}
    >
      {segments.map((seg, idx) =>
        seg.highlighted && seg.rangeIndex !== undefined ? (
          <mark
            key={idx}
            onClick={(e) => {
              if (readOnly) return;
              e.stopPropagation();
              onRemoveHighlight(seg.rangeIndex!);
            }}
            title={readOnly ? undefined : 'Click highlight to remove'}
            className={`bg-[#FFF59D] text-[#1A1F24] px-0.5 rounded-[1px] ${
              readOnly ? '' : 'cursor-pointer hover:bg-[#FDE047]'
            }`}
          >
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </div>
  );
}
