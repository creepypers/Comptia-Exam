import { describe, expect, it } from 'vitest';
import {
  mergeHighlightRange,
  removeHighlightRange,
  splitTextWithHighlights,
} from '../highlights';

describe('highlights engine', () => {
  it('merges overlapping and adjacent highlight ranges cleanly', () => {
    const r1 = mergeHighlightRange([], { start: 10, end: 20 });
    expect(r1).toEqual([{ start: 10, end: 20 }]);

    const r2 = mergeHighlightRange(r1, { start: 15, end: 25 });
    expect(r2).toEqual([{ start: 10, end: 25 }]);

    const r3 = mergeHighlightRange(r2, { start: 25, end: 30 });
    expect(r3).toEqual([{ start: 10, end: 30 }]);

    const r4 = mergeHighlightRange(r3, { start: 2, end: 5 });
    expect(r4).toEqual([
      { start: 2, end: 5 },
      { start: 10, end: 30 },
    ]);
  });

  it('ignores invalid or empty highlight ranges', () => {
    const base = [{ start: 2, end: 6 }];
    expect(mergeHighlightRange(base, { start: 5, end: 5 })).toEqual(base);
    expect(mergeHighlightRange(base, { start: 8, end: 3 })).toEqual(base);
  });

  it('removes a highlight range by index', () => {
    const base = [
      { start: 1, end: 4 },
      { start: 8, end: 12 },
    ];
    expect(removeHighlightRange(base, 0)).toEqual([{ start: 8, end: 12 }]);
    expect(removeHighlightRange(base, 5)).toEqual(base);
  });

  it('splits text into highlighted and non-highlighted segments safely', () => {
    const text = 'Which of the following is BEST?';
    const segs = splitTextWithHighlights(text, [
      { start: 0, end: 5 },
      { start: 26, end: 30 },
    ]);
    expect(segs).toEqual([
      { text: 'Which', highlighted: true, rangeIndex: 0 },
      { text: ' of the following is ', highlighted: false },
      { text: 'BEST', highlighted: true, rangeIndex: 1 },
      { text: '?', highlighted: false },
    ]);
    expect(segs.map((s) => s.text).join('')).toBe(text);
  });

  it('clamps out-of-bounds indices without dropping text', () => {
    const text = 'Hello';
    const segs = splitTextWithHighlights(text, [{ start: -5, end: 99 }]);
    expect(segs).toEqual([{ text: 'Hello', highlighted: true, rangeIndex: 0 }]);
  });
});
