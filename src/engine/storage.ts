import type { ExamAttemptSummary, ExamSession } from '../types/exam';

const ACTIVE_SESSION_KEY = 'comptia_sy0701_active_session_v1';
const HISTORY_KEY = 'comptia_sy0701_history_v1';

export function saveActiveSession(session: ExamSession): void {
  try {
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore quota/storage errors gracefully
  }
}

export function loadActiveSession(): ExamSession | null {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExamSession;
    if (!parsed || typeof parsed.sessionId !== 'string' || !Array.isArray(parsed.questionIds)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveSession(): void {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadHistory(): ExamAttemptSummary[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExamAttemptSummary[]) : [];
  } catch {
    return [];
  }
}

export function saveAttemptToHistory(attempt: ExamAttemptSummary): void {
  try {
    const existing = loadHistory().filter((item) => item.attemptId !== attempt.attemptId);
    const updated = [attempt, ...existing].slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}
