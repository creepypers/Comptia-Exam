export const EXAM_DURATION_SECONDS = 90 * 60;

export type TimerSeverity = 'normal' | 'warning' | 'critical';

export function formatTimeRemaining(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getTimerSeverity(remainingSeconds: number): TimerSeverity {
  if (remainingSeconds < 300) return 'critical';
  if (remainingSeconds < 600) return 'warning';
  return 'normal';
}

export function computeRemainingSeconds(
  remainingAtLastTick: number,
  lastTickAtMs: number,
  nowMs: number
): number {
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - lastTickAtMs) / 1000));
  return Math.max(0, remainingAtLastTick - elapsedSeconds);
}
