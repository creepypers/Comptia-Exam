import { useState } from 'react';
import { BookOpen, Clock, History, Play, ShieldCheck, Shuffle, Trash2 } from 'lucide-react';
import { EXAM_LIST, filterQuestions, getExamLabel } from '../../data/exams';
import { DOMAIN_LIST } from '../../engine/domains';
import { formatTimeRemaining } from '../../engine/timer';
import type {
  BaseExamId,
  DomainNumber,
  ExamAttemptSummary,
  ExamMode,
  ExamSession,
  MixedExamConfig,
  PracticeFilter,
} from '../../types/exam';

interface LauncherScreenProps {
  activeSession: ExamSession | null;
  history: ExamAttemptSummary[];
  onStartExam: (examId: BaseExamId, mode: ExamMode, filter: PracticeFilter) => void;
  onStartMixedExam: (mode: ExamMode, mixConfig: MixedExamConfig) => void;
  onResumeSession: () => void;
  onDiscardSession: () => void;
  onClearHistory: () => void;
}

const QUESTION_COUNTS: Array<{ value: MixedExamConfig['questionCount']; label: string }> = [
  { value: 90, label: '90 Qs (90m)' },
  { value: 45, label: '45 Qs (45m)' },
  { value: 25, label: '25 Qs (25m)' },
  { value: 'all', label: 'All Pool' },
];

export function LauncherScreen({
  activeSession,
  history,
  onStartExam,
  onStartMixedExam,
  onResumeSession,
  onDiscardSession,
  onClearHistory,
}: LauncherScreenProps) {
  const [selectedModes, setSelectedModes] = useState<Record<BaseExamId, ExamMode>>({
    A: 'exam',
    B: 'exam',
    C: 'exam',
  });
  const [practiceFilters, setPracticeFilters] = useState<Record<BaseExamId, PracticeFilter>>({
    A: { domain: 'all' },
    B: { domain: 'all' },
    C: { domain: 'all' },
  });

  const [mixSources, setMixSources] = useState<BaseExamId[]>(['A', 'B', 'C']);
  const [mixCount, setMixCount] = useState<MixedExamConfig['questionCount']>(90);
  const [mixMode, setMixMode] = useState<ExamMode>('exam');
  const [mixIncludePbqs, setMixIncludePbqs] = useState(true);
  const [mixDomainFilter, setMixDomainFilter] =
    useState<MixedExamConfig['domainFilter']>('all');

  function toggleMixSource(id: BaseExamId) {
    setMixSources((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((x) => x !== id);
      }
      return (['A', 'B', 'C'] as BaseExamId[]).filter((x) => x === id || prev.includes(x));
    });
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F8]">
      {/* Top Pearson VUE / CompTIA Header */}
      <header className="bg-[#005A9C] text-white border-b border-[#003E6B] px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white text-[#005A9C] font-extrabold text-sm px-2.5 py-1 rounded-sm tracking-wide">
              CompTIA
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-xl tracking-tight">
                CompTIA Security+ (SY0-701) Practice Exam Simulator
              </h1>
              <p className="text-xs sm:text-sm text-[#DCEBF7]">
                Pearson VUE Authentic Interface · Professor Messer SY0-701 Practice Exams A, B &amp; C (270 Questions)
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-[#003E6B] border border-[#3B82B6] px-3 py-1.5 rounded text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#93C5FD]" />
            <span>Passing Target: 750 / 900</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Domain Weights Reference Strip */}
        <section className="bg-white rounded-md border border-[#C5D1DC] p-4 shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#003E6B] mb-2.5">
            CompTIA Security+ (SY0-701) Official Exam Domains
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {DOMAIN_LIST.map((d) => (
              <div
                key={d.domain}
                className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
              >
                <div className="font-bold text-[#005A9C]">
                  Domain {d.code} · {d.weightPercent}%
                </div>
                <div className="text-[#334155] mt-0.5 leading-snug">{d.title}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Resume In-Progress Banner */}
        {activeSession && (
          <section className="bg-[#FEF3C7]/70 border border-[#D97706] rounded-md p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div>
              <div className="text-sm font-bold text-[#92400E]">
                In-Progress Session Found:{' '}
                {activeSession.examLabel ??
                  getExamLabel(activeSession.examId, activeSession.mixConfig)}{' '}
                ({activeSession.mode === 'exam' ? 'Exam Mode' : 'Practice Mode'})
              </div>
              <div className="text-xs text-[#78350F] mt-0.5">
                Question {activeSession.currentIndex + 1} of {activeSession.questionIds.length} ·{' '}
                {Object.keys(activeSession.answers).length} answered
                {activeSession.mode === 'exam'
                  ? ` · ${formatTimeRemaining(activeSession.remainingSeconds)} remaining`
                  : ''}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onDiscardSession}
                className="px-3 py-1.5 rounded text-xs font-semibold border border-[#D97706] bg-white text-[#92400E] hover:bg-[#FEF3C7]"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={onResumeSession}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded text-xs sm:text-sm font-bold bg-[#005A9C] hover:bg-[#003E6B] text-white"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Resume Session</span>
              </button>
            </div>
          </section>
        )}

        {/* Randomized Mixed Exam Generator */}
        <section className="bg-white rounded-md border-2 border-[#005A9C] shadow-sm overflow-hidden">
          <div className="bg-[#005A9C] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Shuffle className="w-4 h-4" />
              <h2 className="font-bold text-sm sm:text-base">
                Create Randomized Mixed Exam (Unlimited New Exams)
              </h2>
            </div>
            <span className="text-xs bg-[#003E6B] border border-[#3B82B6] px-2.5 py-0.5 rounded font-semibold">
              Pool: {mixSources.length * 90} Questions ({mixSources.join(' + ')})
            </span>
          </div>

          <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            {/* Source Exams */}
            <div className="lg:col-span-3 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#52606D]">
                Source Exams
              </div>
              <div className="flex gap-2">
                {(['A', 'B', 'C'] as BaseExamId[]).map((id) => {
                  const checked = mixSources.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleMixSource(id)}
                      className={`flex-1 py-2 px-2.5 rounded border text-xs font-bold transition-colors ${
                        checked
                          ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B]'
                          : 'bg-white border-[#C5D1DC] text-[#64748B] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      Exam {id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Length */}
            <div className="lg:col-span-4 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#52606D]">
                Exam Length
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {QUESTION_COUNTS.map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setMixCount(opt.value)}
                    className={`py-2 px-2 rounded border text-xs font-semibold transition-colors ${
                      mixCount === opt.value
                        ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B] ring-1 ring-[#005A9C]'
                        : 'bg-white border-[#C5D1DC] text-[#52606D] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode & Domain Filter */}
            <div className="lg:col-span-3 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#52606D]">
                Mode &amp; Options
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMixMode('exam');
                    setMixDomainFilter('all');
                  }}
                  className={`flex-1 py-2 px-2 rounded border text-xs font-semibold transition-colors ${
                    mixMode === 'exam'
                      ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B]'
                      : 'bg-white border-[#C5D1DC] text-[#52606D]'
                  }`}
                >
                  Exam (Timed)
                </button>
                <button
                  type="button"
                  onClick={() => setMixMode('practice')}
                  className={`flex-1 py-2 px-2 rounded border text-xs font-semibold transition-colors ${
                    mixMode === 'practice'
                      ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B]'
                      : 'bg-white border-[#C5D1DC] text-[#52606D]'
                  }`}
                >
                  Practice
                </button>
              </div>
            </div>

            {/* Launch Button */}
            <div className="lg:col-span-2">
              <button
                type="button"
                onClick={() =>
                  onStartMixedExam(mixMode, {
                    sourceExams: mixSources,
                    questionCount: mixCount,
                    includePbqs: mixIncludePbqs,
                    domainFilter: mixMode === 'practice' ? mixDomainFilter : 'all',
                  })
                }
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded font-bold text-xs sm:text-sm bg-[#005A9C] hover:bg-[#003E6B] text-white shadow-sm transition-colors"
              >
                <Shuffle className="w-4 h-4" />
                <span>Generate &amp; Start</span>
              </button>
            </div>

            {/* Secondary Mix Options Row */}
            <div className="lg:col-span-12 pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#52606D]">
              <label className="inline-flex items-center gap-2 font-medium text-[#1A1F24] cursor-pointer">
                <input
                  type="checkbox"
                  checked={mixIncludePbqs}
                  onChange={(e) => setMixIncludePbqs(e.target.checked)}
                  className="rounded border-[#94A3B8] text-[#005A9C]"
                />
                <span>Include PBQs at the start (authentic SY0-701 format)</span>
              </label>

              {mixMode === 'practice' && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#52606D]">Topic filter:</span>
                  <select
                    aria-label="Mixed exam topic filter"
                    value={String(mixDomainFilter)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMixDomainFilter(
                        val === 'all' || val === 'pbq' ? val : (Number(val) as DomainNumber)
                      );
                    }}
                    className="rounded border border-[#C5D1DC] bg-white px-2.5 py-1 text-xs font-medium text-[#1A1F24]"
                  >
                    <option value="all">All Domains (SY0-701 Weighted)</option>
                    <option value="pbq">PBQs Only</option>
                    {DOMAIN_LIST.map((d) => (
                      <option key={d.domain} value={d.domain}>
                        Domain {d.code}: {d.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Exam Cards (A, B, C) */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {EXAM_LIST.map((exam) => {
            const mode = selectedModes[exam.examId];
            const filter = practiceFilters[exam.examId];
            const filteredCount =
              mode === 'practice' ? filterQuestions(exam, filter).length : exam.totalQuestions;

            return (
              <div
                key={exam.examId}
                className="bg-white rounded-md border border-[#C5D1DC] shadow-sm flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="bg-[#E8EEF3] border-b border-[#C5D1DC] px-4 py-3 flex items-center justify-between">
                    <h2 className="font-bold text-base text-[#003E6B]">{exam.title}</h2>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white border border-[#C5D1DC] text-[#005A9C]">
                      90 Questions
                    </span>
                  </div>

                  <div className="p-4 space-y-4 text-sm">
                    <div className="flex items-center justify-between text-xs text-[#52606D]">
                      <span>5 Interactive PBQs + 85 MCQs</span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5" /> 90 min
                      </span>
                    </div>

                    {/* Mode Selector */}
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#52606D] mb-1.5">
                        Select Mode
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedModes((prev) => ({ ...prev, [exam.examId]: 'exam' }))
                          }
                          className={`px-3 py-2 rounded border text-xs font-semibold text-left transition-colors ${
                            mode === 'exam'
                              ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B] ring-1 ring-[#005A9C]'
                              : 'bg-white border-[#C5D1DC] text-[#52606D] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="font-bold">Exam Mode</div>
                          <div className="text-[11px] opacity-85 mt-0.5">90:00 Timed</div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedModes((prev) => ({ ...prev, [exam.examId]: 'practice' }))
                          }
                          className={`px-3 py-2 rounded border text-xs font-semibold text-left transition-colors ${
                            mode === 'practice'
                              ? 'bg-[#EBF4FC] border-[#005A9C] text-[#003E6B] ring-1 ring-[#005A9C]'
                              : 'bg-white border-[#C5D1DC] text-[#52606D] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div className="font-bold">Practice Mode</div>
                          <div className="text-[11px] opacity-85 mt-0.5">Instant Check</div>
                        </button>
                      </div>
                    </div>

                    {mode === 'practice' ? (
                      <div>
                        <label
                          htmlFor={`filter-${exam.examId}`}
                          className="block text-xs font-bold uppercase tracking-wider text-[#52606D] mb-1"
                        >
                          Practice Filter ({filteredCount} questions)
                        </label>
                        <select
                          id={`filter-${exam.examId}`}
                          value={String(filter.domain)}
                          onChange={(e) => {
                            const val = e.target.value;
                            const domain =
                              val === 'all' || val === 'pbq'
                                ? val
                                : (Number(val) as DomainNumber);
                            setPracticeFilters((prev) => ({
                              ...prev,
                              [exam.examId]: { domain },
                            }));
                          }}
                          className="w-full rounded border border-[#C5D1DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1A1F24]"
                        >
                          <option value="all">All Questions (90)</option>
                          <option value="pbq">PBQs Only (5)</option>
                          {DOMAIN_LIST.map((d) => (
                            <option key={d.domain} value={d.domain}>
                              Domain {d.code}: {d.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs text-[#52606D] flex items-start gap-2">
                        <BookOpen className="w-4 h-4 text-[#005A9C] shrink-0 mt-0.5" />
                        <span>
                          Simulates Pearson VUE test center conditions with Whiteboard, Calculator,
                          Flagging &amp; Item Review.
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <button
                    type="button"
                    onClick={() => onStartExam(exam.examId, mode, filter)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded font-bold text-sm bg-[#005A9C] hover:bg-[#003E6B] text-white transition-colors"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      Start Exam {exam.examId} ({mode === 'exam' ? 'Timed' : 'Practice'})
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        {/* Exam History */}
        <section className="bg-white rounded-md border border-[#C5D1DC] shadow-sm overflow-hidden">
          <div className="bg-[#E8EEF3] border-b border-[#C5D1DC] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm text-[#003E6B]">
              <History className="w-4 h-4" />
              <span>Exam Attempt History</span>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="p-6 text-center text-xs sm:text-sm text-[#52606D]">
              No completed attempts yet. Complete an exam or practice session to track your scores here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#52606D] bg-[#FAFBFD]">
                    <th className="px-4 py-2.5 font-semibold">Date</th>
                    <th className="px-4 py-2.5 font-semibold">Exam</th>
                    <th className="px-4 py-2.5 font-semibold">Mode</th>
                    <th className="px-4 py-2.5 font-semibold">Score</th>
                    <th className="px-4 py-2.5 font-semibold">Est. Scaled</th>
                    <th className="px-4 py-2.5 font-semibold">Time Used</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {history.map((h) => (
                    <tr key={h.attemptId} className="hover:bg-[#F8FAFC]">
                      <td className="px-4 py-2.5 text-[#52606D]">
                        {new Date(h.completedAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 font-bold text-[#003E6B]">
                        {h.examLabel ?? `Exam ${h.examId}`}
                      </td>
                      <td className="px-4 py-2.5 capitalize">{h.mode}</td>
                      <td className="px-4 py-2.5 font-semibold">
                        {h.strictCorrect}/{h.totalQuestions} ({h.percentage}%)
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-bold ${
                            h.scaledScore >= 750
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                        >
                          {h.scaledScore} / 900
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-xs">
                        {formatTimeRemaining(h.durationUsedSeconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
