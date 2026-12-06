import type { TextRange } from '../types/exam';

export interface TextSegment {
  text: string;
  highlighted: boolean;
  rangeIndex?: number;
}

export function mergeHighlightRange(
  existing: readonly TextRange[],
  next: TextRange
): TextRange[] {
  if (next.end <= next.start) {
    return [...existing];
  }

  const combined = [...existing, { start: next.start, end: next.end }].sort(
    (a, b) => a.start - b.start || a.end - b.end
  );

  const merged: TextRange[] = [];
  for (const range of combined) {
    if (range.end <= range.start) continue;
    const prev = merged[merged.length - 1];
    if (!prev || range.start > prev.end) {
      merged.push({ ...range });
    } else {
      prev.end = Math.max(prev.end, range.end);
    }
  }
  return merged;
}

export function removeHighlightRange(
  existing: readonly TextRange[],
  targetIndex: number
): TextRange[] {
  if (targetIndex < 0 || targetIndex >= existing.length) {
    return [...existing];
  }
  return existing.filter((_, idx) => idx !== targetIndex);
}

export function splitTextWithHighlights(
  text: string,
  ranges: readonly TextRange[]
): TextSegment[] {
  if (!ranges.length || !text.length) {
    return [{ text, highlighted: false }];
  }

  const len = text.length;
  const normalized = ranges
    .map((r, originalIdx) => ({
      start: Math.max(0, Math.min(len, r.start)),
      end: Math.max(0, Math.min(len, r.end)),
      originalIdx,
    }))
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start);

  if (!normalized.length) {
    return [{ text, highlighted: false }];
  }

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const r of normalized) {
    const start = Math.max(cursor, r.start);
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false });
    }
    if (r.end > start) {
      segments.push({
        text: text.slice(start, r.end),
        highlighted: true,
        rangeIndex: r.originalIdx,
      });
      cursor = r.end;
    }
  }

  if (cursor < len) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }

  return segments;
}
