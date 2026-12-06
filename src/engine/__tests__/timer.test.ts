import { describe, expect, it } from 'vitest';
import {
  computeRemainingSeconds,
  EXAM_DURATION_SECONDS,
  formatTimeRemaining,
  getTimerSeverity,
} from '../timer';

describe('timer engine', () => {
  it('formats seconds as MM:SS', () => {
    expect(formatTimeRemaining(EXAM_DURATION_SECONDS)).toBe('90:00');
    expect(formatTimeRemaining(595)).toBe('09:55');
    expect(formatTimeRemaining(5)).toBe('00:05');
    expect(formatTimeRemaining(0)).toBe('00:00');
    expect(formatTimeRemaining(-10)).toBe('00:00');
  });

  it('returns proper timer severity thresholds', () => {
    expect(getTimerSeverity(1200)).toBe('normal');
    expect(getTimerSeverity(599)).toBe('warning');
    expect(getTimerSeverity(299)).toBe('critical');
    expect(getTimerSeverity(0)).toBe('critical');
  });

  it('computes elapsed seconds accurately across reload/sleep', () => {
    const now = 1_000_000;
    expect(computeRemainingSeconds(5400, now - 15_000, now)).toBe(5385);
    expect(computeRemainingSeconds(10, now - 20_000, now)).toBe(0);
  });
});
