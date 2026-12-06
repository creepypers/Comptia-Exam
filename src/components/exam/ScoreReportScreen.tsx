import { useState } from 'react';
import { Award, Home, RotateCcw } from 'lucide-react';
import { DOMAIN_LIST } from '../../engine/domains';
import { formatTimeRemaining } from '../../engine/timer';
import type {
  DomainNumber,
  ExamGradeReport,
  ExamId,
  ExamMode,
  Question,
  UserAnswer,
} from '../../types/exam';
import { QuestionReviewCard } from './QuestionReviewCard';

interface ScoreReportScreenProps {
  examId: ExamId;
  examLabel?: string;
  mode: ExamMode;
  questions: Question[];
  answers: Record<string, UserAnswer>;
  flaggedIds: string[];
  comments?: Record<string, string>;
  durationUsedSeconds: number;
  totalDurationSeconds?: number;
  report: ExamGradeReport;
  onRetake: () => void;
  onBackHome: () => void;
}

type ReviewFilter = 'all' | 'incorrect' | 'correct' | 'flagged' | 'pbq';

const TIER_INFO: Record<
  ExamGradeReport['readinessTier'],
  { label: string; desc: string; badgeClass: string }
> = {
  ready: {
    label: 'Exam Ready (Over 90%)',
    desc: 'Strong mastery across SY0-701 objectives — ready to schedule your CompTIA Security+ exam.',
    badgeClass: 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]',
  },
  strong: {
    label: 'Strong Showing (80%–90%)',
    desc: 'Solid score (~85% is a strong readiness benchmark). Review missed objectives below.',
    badgeClass: 'bg-[#EBF4FC] text-[#005A9C] border-[#93C5FD]',
  },
  close: {
    label: 'Getting Close (70%–80%)',
    desc: 'Good foundation. Focus on the weaker SY0-701 domains highlighted in the breakdown.',
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  },
  'needs-study': {
    label: 'Additional Study Recommended (70% or lower)',
    desc: 'Use the domain breakdown and Professor Messer video links below to close objective gaps.',
    badgeClass: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]',
  },
};

export function ScoreReportScreen({
  examId,
  examLabel,
  mode,
  questions,
  answers,
  flaggedIds,
  comments,
  durationUsedSeconds,
  totalDurationSeconds,
  report,
  onRetake,
  onBackHome,
}: ScoreReportScreenProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [domainFilter, setDomainFilter] = useState<DomainNumber | 'all'>('all');
  const flaggedSet = new Set(flaggedIds);
  const tier = TIER_INFO[report.readinessTier];
  const displayLabel = examLabel ?? `Exam ${examId}`;
  const limitLabel = formatTimeRemaining(totalDurationSeconds ?? 90 * 60);

  const filteredQuestions = questions
    .map((q, idx) => ({ question: q, index: idx }))
    .filter(({ question }) => {
      if (domainFilter !== 'all' && question.domain !== domainFilter) return false;
      const res = report.questionResults[question.id];
      if (filter === 'incorrect') return !res?.isCorrect;
      if (filter === 'correct') return Boolean(res?.isCorrect);
      if (filter === 'flagged') return flaggedSet.has(question.id);
      if (filter === 'pbq') return question.kind !== 'mcq';
      return true;
    });

  return (
    <div className="min-h-dvh flex flex-col bg-[#F4F6F8]">
      <header className="bg-[#005A9C] text-white border-b border-[#003E6B] px-4 sm:px-6 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="bg-white text-[#005A9C] font-extrabold text-xs px-2 py-0.5 rounded-sm">
              CompTIA
            </span>
            <h1 className="font-semibold text-sm sm:text-base">
              Score Report — CompTIA Security+ (SY0-701) {displayLabel} ({mode === 'exam' ? 'Exam Mode' : 'Practice Mode'})
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[#003E6B] hover:bg-[#002D4F] border border-[#3B82B6]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{examId === 'MIX' ? 'New Random Mix' : 'Retake Exam'}</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-white text-[#003E6B] hover:bg-[#EBF4FC]"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Launcher</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Top Score Summary */}
        <section className="bg-white rounded-md border border-[#C5D1DC] shadow-sm p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <div>
              <div className="flex items-center gap-2 text-[#003E6B] font-bold text-lg sm:text-xl">
                <Award className="w-6 h-6 text-[#005A9C]" />
                <span>Candidate Score Summary</span>
              </div>
              <p className="text-xs sm:text-sm text-[#52606D] mt-1">{tier.desc}</p>
            </div>
            <span className={`px-3 py-1 rounded border text-xs sm:text-sm font-bold ${tier.badgeClass}`}>
              {tier.label}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            <div className="rounded border border-[#C5D1DC] bg-[#F8FAFC] p-3.5">
              <div className="text-xs text-[#52606D] font-semibold uppercase">Correct Score</div>
              <div className="text-2xl font-extrabold text-[#003E6B] mt-1">
                {report.percentage}%
              </div>
              <div className="text-xs text-[#52606D] mt-0.5">
                {report.strictCorrect} / {report.totalQuestions} questions
              </div>
            </div>

            <div className="rounded border border-[#C5D1DC] bg-[#F8FAFC] p-3.5">
              <div className="text-xs text-[#52606D] font-semibold uppercase">
                Est. Scaled Score
              </div>
              <div className="text-2xl font-extrabold text-[#005A9C] mt-1">
                {report.scaledScore} <span className="text-sm font-normal text-[#52606D]">/ 900</span>
              </div>
              <div className="text-[11px] text-[#52606D] mt-0.5">
                Passing target: 750 (estimate only)
              </div>
            </div>

            <div className="rounded border border-[#C5D1DC] bg-[#F8FAFC] p-3.5">
              <div className="text-xs text-[#52606D] font-semibold uppercase">
                Partial PBQ+MCQ Parts
              </div>
              <div className="text-2xl font-extrabold text-[#1A1F24] mt-1">
                {report.partialEarned} <span className="text-sm font-normal text-[#52606D]">/ {report.partialMax}</span>
              </div>
              <div className="text-xs text-[#52606D] mt-0.5">Sub-item accuracy</div>
            </div>

            <div className="rounded border border-[#C5D1DC] bg-[#F8FAFC] p-3.5">
              <div className="text-xs text-[#52606D] font-semibold uppercase">Time Elapsed</div>
              <div className="text-2xl font-extrabold font-mono text-[#1A1F24] mt-1">
                {formatTimeRemaining(durationUsedSeconds)}
              </div>
              <div className="text-xs text-[#52606D] mt-0.5">
                {mode === 'exam' ? `of ${limitLabel} limit` : 'Practice Mode'}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] mt-3">
            Note: CompTIA does not publish its exact scaled scoring formula; the 100–900 scaled score
            above is an educational estimate alongside your exact question count.
          </p>
        </section>

        {/* Domain Breakdown */}
        <section className="bg-white rounded-md border border-[#C5D1DC] shadow-sm p-5 sm:p-6">
          <h2 className="font-bold text-base text-[#003E6B] mb-4">
            SY0-701 Performance by Exam Domain
          </h2>
          <div className="space-y-3">
            {report.domainBreakdown.map((d) => {
              if (d.total === 0) return null;
              const barColor =
                d.percentage >= 80
                  ? 'bg-[#15803D]'
                  : d.percentage >= 70
                    ? 'bg-[#D97706]'
                    : 'bg-[#B91C1C]';

              return (
                <div key={d.domain}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm mb-1">
                    <span className="font-semibold text-[#1A1F24]">
                      {d.title}{' '}
                      <span className="font-normal text-[#64748B]">({d.weightPercent}% exam weight)</span>
                    </span>
                    <span className="font-bold text-[#003E6B]">
                      {d.correct}/{d.total} ({d.percentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[#E8EEF3] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${d.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Question-by-Question Detailed Review */}
        <section className="space-y-3">
          <div className="bg-white rounded-md border border-[#C5D1DC] p-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-base text-[#003E6B]">
              Detailed Question Review ({filteredQuestions.length})
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'incorrect', label: 'Incorrect' },
                    { id: 'correct', label: 'Correct' },
                    { id: 'flagged', label: 'Flagged' },
                    { id: 'pbq', label: 'PBQs' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFilter(t.id)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors ${
                      filter === t.id
                        ? 'bg-[#005A9C] border-[#003E6B] text-white'
                        : 'bg-[#F8FAFC] border-[#C5D1DC] text-[#1A1F24] hover:bg-[#E8EEF3]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <select
                aria-label="Filter review by domain"
                value={domainFilter}
                onChange={(e) =>
                  setDomainFilter(
                    e.target.value === 'all' ? 'all' : (Number(e.target.value) as DomainNumber)
                  )
                }
                className="rounded border border-[#C5D1DC] bg-white px-2.5 py-1 text-xs font-medium text-[#1A1F24]"
              >
                <option value="all">All Domains</option>
                {DOMAIN_LIST.map((d) => (
                  <option key={d.domain} value={d.domain}>
                    {d.code} {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredQuestions.map(({ question, index }) => (
              <QuestionReviewCard
                key={question.id}
                index={index}
                question={question}
                answer={answers[question.id]}
                grade={report.questionResults[question.id]}
                isFlagged={flaggedSet.has(question.id)}
                comment={comments?.[question.id]}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
